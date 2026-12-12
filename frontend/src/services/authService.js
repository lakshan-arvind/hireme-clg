/**
 * authService.js — sign-in / registration through the FastAPI /auth endpoints.
 * FastAPI verifies credentials with Supabase Auth and returns the Supabase session.
 */
import { apiRequest, ApiError } from './apiClient';
import { createClient as createSupabaseClient } from '../utils/supabase/client';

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

/** Send a Supabase password-recovery email (FR-AUTH-06). */
export async function requestPasswordReset(email) {
  const supabase = createSupabaseClient();
  if (!supabase) {
    throw new Error('Password reset needs Supabase. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
  }
  const redirectTo = `${window.location.origin}/auth/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  if (error) throw new Error(error.message);
}

/** Finish recovery: the Supabase client picks the recovery session up from the email link. */
export async function completePasswordReset(newPassword) {
  const supabase = createSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    throw new Error('This reset link is invalid or has expired. Request a new one from the sign-in page.');
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
  await supabase.auth.signOut();
}
