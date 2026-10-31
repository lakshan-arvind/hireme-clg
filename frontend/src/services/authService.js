import { apiRequest, ApiError } from './apiClient';
import config from '../config/env';

/** User-facing login errors (aligned with e2e and backend 401 responses). */
export function formatLoginError(err) {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      // Keep the backend's specific hint when the account exists under another role.
      if (/wrong role/i.test(err.message || '')) return err.message;
      return 'Invalid email or password.';
    }
    if (err.status === 0) {
      return err.message;
    }
    if (err.status >= 500) {
      return 'Server error. Try again shortly or check that the backend is running.';
    }
    return err.message || 'Login failed.';
  }
  const msg = err?.message || '';
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Cannot reach the API. Start the backend (python main.py) and try again.';
  }
  return msg || 'Login failed.';
}

export async function loginApi(role, email, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password, role },
  });
  return {
    success: true,
    token: data.access_token,
    user: data.user,
  };
}

export async function registerApi(payload) {
  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
  });
  return {
    success: true,
    token: data.access_token,
    user: data.user,
  };
}

export async function getMe() {
  const data = await apiRequest('/auth/me');
  return data.user;
}

export async function updateMyProfile(payload) {
  const data = await apiRequest('/auth/me', { method: 'PATCH', body: payload });
  return data.user;
}

/** Mock login only when API is unreachable — not the default when backend is up. */
export function shouldUseMockAuthFallback() {
  return config.enableMockData;
}

export function isMockAuthToken(token) {
  if (!token || typeof token !== 'string') return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const sig = atob(parts[2].replace(/-/g, '+').replace(/_/g, '/'));
    return sig.includes('hireme_mock_sig');
  } catch {
    return false;
  }
}
