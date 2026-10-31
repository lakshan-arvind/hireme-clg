/**
 * authStorage.js — per-tab login sessions.
 *
 * Each browser tab owns its session in sessionStorage, so a student can be signed
 * in on one tab and a company on another without either tab's requests picking up
 * the other's token. localStorage only holds the most recent "Remember me" login,
 * which a brand-new tab adopts (and then pins into its own sessionStorage).
 *
 * A session is the Supabase access token, its refresh token and expiry (all
 * issued through the FastAPI /auth endpoints) plus the cached profile.
 */
import config from '../config/env';

const TOKEN_KEY = config.jwtStorageKey;
const REFRESH_KEY = config.refreshStorageKey;
const EXPIRES_KEY = config.expiresAtStorageKey;
const USER_KEY = config.userStorageKey;
const SESSION_KEYS = [TOKEN_KEY, REFRESH_KEY, EXPIRES_KEY, USER_KEY];

const hasWindow = () => typeof window !== 'undefined';

function safeGet(storageName, key) {
  if (!hasWindow()) return null;
  try { return window[storageName].getItem(key); } catch { return null; }
}

function safeSet(storageName, key, value) {
  if (!hasWindow()) return;
  try {
    if (value === null || value === undefined) window[storageName].removeItem(key);
    else window[storageName].setItem(key, value);
  } catch { /* storage unavailable */ }
}

function safeRemove(storageName, key) {
  if (!hasWindow()) return;
  try { window[storageName].removeItem(key); } catch { /* storage unavailable */ }
}

/** Copy the remembered login into this tab if the tab has no session of its own yet. */
function adoptRememberedSession() {
  if (safeGet('sessionStorage', TOKEN_KEY)) return;
  const token = safeGet('localStorage', TOKEN_KEY);
  const user = safeGet('localStorage', USER_KEY);
  if (token && user) {
    SESSION_KEYS.forEach((key) => safeSet('sessionStorage', key, safeGet('localStorage', key)));
  }
}

/** The access token for this tab only. */
export function getAuthToken() {
  adoptRememberedSession();
  return safeGet('sessionStorage', TOKEN_KEY);
}

export function getRefreshToken() {
  adoptRememberedSession();
  return safeGet('sessionStorage', REFRESH_KEY);
}

/** Epoch milliseconds when the access token expires (0 if unknown). */
export function getTokenExpiresAt() {
  adoptRememberedSession();
  return Number(safeGet('sessionStorage', EXPIRES_KEY)) || 0;
}

/** Raw serialized user for this tab only. */
export function getStoredUserRaw() {
  adoptRememberedSession();
  return safeGet('sessionStorage', USER_KEY);
}

function isRememberedSession() {
  const token = safeGet('sessionStorage', TOKEN_KEY);
  return Boolean(token && safeGet('localStorage', TOKEN_KEY) === token);
}

/**
 * Persist a session for this tab.
 * @param {{ token: string, refreshToken?: string|null, expiresIn?: number|null, user: object }} session
 */
export function saveSession({ token, refreshToken = null, expiresIn = null, user }, rememberMe = false) {
  const values = {
    [TOKEN_KEY]: token,
    [REFRESH_KEY]: refreshToken || null,
    [EXPIRES_KEY]: expiresIn ? String(Date.now() + Number(expiresIn) * 1000) : null,
    [USER_KEY]: JSON.stringify(user),
  };
  Object.entries(values).forEach(([key, value]) => safeSet('sessionStorage', key, value));
  if (rememberMe) {
    Object.entries(values).forEach(([key, value]) => safeSet('localStorage', key, value));
  }
}

/** Swap in refreshed tokens, keeping the remembered copy in sync. */
export function saveRefreshedTokens({ token, refreshToken, expiresIn }) {
  const remembered = isRememberedSession();
  const values = {
    [TOKEN_KEY]: token,
    [REFRESH_KEY]: refreshToken || getRefreshToken(),
    [EXPIRES_KEY]: expiresIn ? String(Date.now() + Number(expiresIn) * 1000) : null,
  };
  Object.entries(values).forEach(([key, value]) => {
    safeSet('sessionStorage', key, value);
    if (remembered) safeSet('localStorage', key, value);
  });
}

/** Update the cached user for this tab (and the remembered copy if it is the same login). */
export function saveStoredUser(user) {
  const serialized = JSON.stringify(user);
  const remembered = isRememberedSession();
  safeSet('sessionStorage', USER_KEY, serialized);
  if (remembered) safeSet('localStorage', USER_KEY, serialized);
}

/** Sign this tab out. Forgets the remembered login only if it is this tab's login. */
export function clearSession() {
  const token = safeGet('sessionStorage', TOKEN_KEY);
  if (!token || safeGet('localStorage', TOKEN_KEY) === token) {
    SESSION_KEYS.forEach((key) => safeRemove('localStorage', key));
  }
  SESSION_KEYS.forEach((key) => safeRemove('sessionStorage', key));
}

export function authHeader() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
