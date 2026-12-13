/**
 * authService.js — sign-in / registration through the FastAPI /auth endpoints.
 * FastAPI verifies credentials with Supabase Auth and returns the Supabase session.
 */
import { apiRequest, ApiError } from './apiClient';

/** User-facing login errors (aligned with backend 401 responses). */
export function formatLoginError(err) {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      // Keep the backend's specific hint when the account exists under another role.
      if (/wrong role|confirm your email/i.test(err.message || '')) return err.message;
      return 'Invalid email or password.';
    }
    if (err.status === 0) return err.message;
    if (err.status === 503) return err.message || 'Authentication service is unavailable.';
    if (err.status >= 500) return 'Server error. Try again shortly or check that the backend is running.';
    return err.message || 'Login failed.';
  }
  const msg = err?.message || '';
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Cannot reach the API. Start the backend and try again.';
  }
  return msg || 'Login failed.';
}

function toSession(data) {
  return {
    token: data.access_token,
    refreshToken: data.refresh_token || null,
    expiresIn: data.expires_in || null,
    user: data.user,
  };
}

export async function loginApi(role, email, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password, role },
    skipAuth: true,
  });
  return toSession(data);
}

export async function registerApi(payload) {
  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
    skipAuth: true,
  });
  return toSession(data);
}

/**
 * End a session on the server. Pass `token` when this tab's storage may already
 * be cleared by the time the request is sent.
 */
export async function logoutApi(token) {
  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
      skipRefresh: true,
      ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
    });
  } catch {
    /* already signed out server-side */
  }
}

export async function getMe() {
  const data = await apiRequest('/auth/me');
  return data.user;
}

export async function updateMyProfile(payload) {
  const data = await apiRequest('/auth/me', { method: 'PATCH', body: payload });
  return data.user;
}

// ── Email-first sign-in with one-time codes ───────────────────────
/** Step 1: `{ exists, role }`: a returning user gets the password step, a new one a verification code. */
export async function checkEmailApi(email) {
  return apiRequest('/auth/check-email', { method: 'POST', body: { email: email.trim() }, skipAuth: true });
}

/**
 * Email a 6-digit code. `purpose` is 'signup' (new address) or 'reset' (forgot password).
 * Returns `{ challenge }`, which goes back with the code. Development servers without SMTP also return `dev_code`.
 */
export async function sendCodeApi(email, purpose, role) {
  return apiRequest('/auth/send-code', { method: 'POST', body: { email: email.trim(), purpose, role }, skipAuth: true });
}

/** Check the code typed on the page. Returns `{ token }`, used to finish sign-up or the password reset. */
export async function verifyCodeApi(challenge, code) {
  return apiRequest('/auth/verify-code', { method: 'POST', body: { challenge, code: code.trim() }, skipAuth: true });
}

/** After the code: profile name and password, then a signed-in session. */
export async function completeSignupApi({ token, name, password }) {
  const data = await apiRequest('/auth/complete-signup', {
    method: 'POST', body: { token, name: name.trim(), password }, skipAuth: true, skipRefresh: true,
  });
  return toSession(data);
}

/** After a reset code: set the new password and sign in (FR-AUTH-06). */
export async function completePasswordReset(token, newPassword) {
  const data = await apiRequest('/auth/reset-password', {
    method: 'POST', body: { token, password: newPassword }, skipAuth: true, skipRefresh: true,
  });
  return toSession(data);
}
