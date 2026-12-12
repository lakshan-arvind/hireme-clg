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

// Latest tokens of each Supabase session, shared by every tab using that session.
const LATEST_PREFIX = 'hireme_session_latest:';
const LATEST_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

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

/**
 * The Supabase session id (`session_id` claim) of an access token, or null.
 * Tabs whose tokens carry the same id share one server session: a new tab that
 * adopted the remembered login, or a duplicated tab (which copies sessionStorage).
 */
export function sessionIdOf(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const payload = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.session_id === 'string' ? payload.session_id : null;
  } catch {
    return null;
  }
}

/** True when this tab's login is the remembered one (same session, or same token offline). */
function isRememberedSession() {
  const token = safeGet('sessionStorage', TOKEN_KEY);
  const remembered = safeGet('localStorage', TOKEN_KEY);
  if (!token || !remembered) return false;
  if (token === remembered) return true;
  const sid = sessionIdOf(token);
  return Boolean(sid && sid === sessionIdOf(remembered));
}

/** Latest tokens another tab obtained for this session, if any. */
export function readLatestTokens(sessionId) {
  if (!sessionId) return null;
  try {
    const raw = safeGet('localStorage', LATEST_PREFIX + sessionId);
    const latest = raw ? JSON.parse(raw) : null;
    return latest?.token && latest?.refreshToken ? latest : null;
  } catch {
    return null;
  }
}

/** Record freshly rotated tokens so other tabs on the same session follow along. */
function publishLatestTokens({ token, refreshToken, expiresAt }) {
  const sid = sessionIdOf(token);
  if (!sid || !refreshToken || !hasWindow()) return;
  const now = Date.now();
  safeSet('localStorage', LATEST_PREFIX + sid, JSON.stringify({ token, refreshToken, expiresAt, at: now }));
  try {
    for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith(LATEST_PREFIX)) continue;
      const at = Number(JSON.parse(window.localStorage.getItem(key) || '{}').at) || 0;
      if (now - at > LATEST_MAX_AGE_MS) window.localStorage.removeItem(key);
    }
  } catch { /* storage unavailable */ }
}

/**
 * Put rotated tokens into this tab (and the remembered copy if it is the same login).
 * @param {{ token: string, refreshToken?: string|null, expiresAt?: number|null }} tokens
 */
export function adoptTokens({ token, refreshToken, expiresAt }) {
  const remembered = isRememberedSession();
  const values = {
    [TOKEN_KEY]: token,
    [REFRESH_KEY]: refreshToken || getRefreshToken(),
    [EXPIRES_KEY]: expiresAt ? String(expiresAt) : null,
  };
  Object.entries(values).forEach(([key, value]) => {
    safeSet('sessionStorage', key, value);
    if (remembered) safeSet('localStorage', key, value);
  });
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

/** Swap in refreshed tokens and share them with other tabs on the same session. */
export function saveRefreshedTokens({ token, refreshToken, expiresIn }) {
  const tokens = {
    token,
    refreshToken: refreshToken || getRefreshToken(),
    expiresAt: expiresIn ? Date.now() + Number(expiresIn) * 1000 : null,
  };
  adoptTokens(tokens);
  publishLatestTokens(tokens);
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
  if (!token || isRememberedSession()) {
    SESSION_KEYS.forEach((key) => safeRemove('localStorage', key));
  }
  SESSION_KEYS.forEach((key) => safeRemove('sessionStorage', key));
}

/** This tab's signed-in user id, for keying per-user browser preferences. */
export function currentUserId() {
  try {
    return JSON.parse(getStoredUserRaw() || 'null')?.id || 'guest';
  } catch {
    return 'guest';
  }
}

export function authHeader() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
