/**
 * apiClient.js — HTTP client for the FastAPI backend.
 *
 * Attaches this tab's Supabase access token, refreshes it shortly before it
 * expires (and once more after a 401), and normalises errors into ApiError.
 */

import config from '../config/env';
import {
  getAuthToken, getRefreshToken, getTokenExpiresAt, saveRefreshedTokens, saveStoredUser,
  sessionIdOf, readLatestTokens, adoptTokens,
} from './authStorage';
import { dispatchAuthForbidden } from './authSessionEvents';

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const REFRESH_MARGIN_MS = 60_000;
let refreshInFlight = null;

function apiUrl(path, query) {
  const qs = query && Object.keys(query).length ? `?${new URLSearchParams(query)}` : '';
  return `${config.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}${qs}`;
}

/**
 * Run `fn` while holding a lock shared by every tab of this browser that uses the
 * same Supabase session, so only one of them rotates the refresh token at a time.
 */
function withSessionLock(sessionId, fn) {
  if (sessionId && typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(`hireme-auth-refresh:${sessionId}`, fn);
  }
  return fn();
}

/**
 * Exchange the refresh token for a new session (one request at a time per tab).
 *
 * Supabase refresh tokens are single-use: if two tabs share a session (a tab that
 * adopted the remembered login, or a duplicated tab) and both refreshed with the
 * same token, Supabase would treat it as token reuse and revoke the session in
 * every tab. So refreshes are serialised across tabs, and a tab first adopts the
 * tokens another tab already rotated to.
 */
async function refreshAccessToken() {
  if (!getRefreshToken()) return null;
  if (!refreshInFlight) {
    refreshInFlight = withSessionLock(sessionIdOf(getAuthToken()), async () => {
      const latest = readLatestTokens(sessionIdOf(getAuthToken()));
      if (
        latest
        && latest.refreshToken !== getRefreshToken()
        && (!latest.expiresAt || latest.expiresAt - Date.now() > REFRESH_MARGIN_MS)
      ) {
        adoptTokens(latest);
        return latest.token;
      }

      const response = await fetch(apiUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: getRefreshToken() }),
      });
      if (!response.ok) return null;
      const data = await response.json();
      saveRefreshedTokens({
        token: data.access_token,
        refreshToken: data.refresh_token,
        expiresIn: data.expires_in,
      });
      if (data.user) saveStoredUser(data.user);
      return data.access_token;
    })
      .catch(() => null)
      .finally(() => { setTimeout(() => { refreshInFlight = null; }, 0); });
  }
  return refreshInFlight;
}

async function currentToken() {
  const token = getAuthToken();
  if (!token) return null;
  const expiresAt = getTokenExpiresAt();
  if (expiresAt && expiresAt - Date.now() < REFRESH_MARGIN_MS && getRefreshToken()) {
    return (await refreshAccessToken()) || token;
  }
  return token;
}

/**
 * fetch() against the API with auth handling. Returns the raw Response.
 * @param {string} path
 * @param {RequestInit & { query?: object, skipAuth?: boolean, skipRefresh?: boolean }} options
 */
export async function apiFetch(path, options = {}) {
  const { query, skipAuth = false, skipRefresh = false, headers = {}, ...init } = options;
  const send = async (token) => fetch(apiUrl(path, query), {
    ...init,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
  });

  const token = skipAuth ? null : await currentToken();
  let response;
  try {
    response = await send(token);
    if (response.status === 401 && token && !skipRefresh) {
      const fresh = await refreshAccessToken();
      if (fresh) response = await send(fresh);
    }
  } catch {
    throw new ApiError('Cannot reach the API. Start the backend and try again.', 0, null);
  }
  return response;
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function errorMessage(data, fallback) {
  if (typeof data?.detail === 'string') return data.detail;
  if (Array.isArray(data?.detail)) {
    return data.detail.map((d) => d.msg || d.message || JSON.stringify(d)).join(', ');
  }
  return data?.message || fallback;
}

async function handle(response, fallback, hadToken) {
  const data = await readJson(response);
  if (!response.ok) {
    const message = errorMessage(data, fallback);
    if (response.status === 403 && /insufficient permissions/i.test(message)) {
      dispatchAuthForbidden(message);
    }
    if (response.status === 401 && hadToken) {
      dispatchAuthForbidden('Your session expired. Please sign in again.');
    }
    throw new ApiError(message, response.status, data);
  }
  return data;
}

/**
 * JSON request.
 * @param {string} path - API path relative to base URL (e.g. '/auth/login')
 * @param {RequestInit & { body?: object, skipAuth?: boolean, skipRefresh?: boolean }} options
 */
export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const response = await apiFetch(path, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  return handle(response, 'Request failed', !rest.skipAuth && Boolean(getAuthToken()));
}

/** Upload multipart/form-data (e.g. resume files). */
export async function uploadFile(path, file, query = {}) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiFetch(path, { method: 'POST', body: formData, query });
  return handle(response, 'Upload failed', Boolean(getAuthToken()));
}

/** POST multipart/form-data with several named fields (files and plain values). */
export async function postForm(path, fields) {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value instanceof Blob) formData.append(key, value, value.name || `${key}.webm`);
    else if (value !== undefined && value !== null) formData.append(key, String(value));
  });
  const response = await apiFetch(path, { method: 'POST', body: formData });
  return handle(response, 'Upload failed', Boolean(getAuthToken()));
}

/** Resolve an API-relative file link (local mode) or pass through an absolute signed URL. */
export function getFileUrl(relativePath) {
  if (!relativePath) return null;
  if (/^https?:\/\//.test(relativePath)) return relativePath;
  const base = config.apiBaseUrl.replace(/\/api\/v1\/?$/, '');
  return `${base}${relativePath.startsWith('/') ? relativePath : `/${relativePath}`}`;
}

export function isMockMode() {
  return config.enableMockData;
}

export default { apiRequest, apiFetch, uploadFile, getFileUrl, isMockMode, ApiError };
