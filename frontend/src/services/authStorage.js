/**
 * authStorage.js — per-tab login sessions.
 *
 * Each browser tab owns its session in sessionStorage, so a student can be signed
 * in on one tab and a company on another without either tab's requests picking up
 * the other's token. localStorage only holds the most recent "Remember me" login,
 * which a brand-new tab adopts (and then pins into its own sessionStorage).
 */
import config from '../config/env';

const TOKEN_KEY = config.jwtStorageKey;
const USER_KEY = config.userStorageKey;

function safeGet(storage, key) {
  try { return storage.getItem(key); } catch { return null; }
}

function safeSet(storage, key, value) {
  try { storage.setItem(key, value); } catch { /* storage unavailable */ }
}

function safeRemove(storage, key) {
  try { storage.removeItem(key); } catch { /* storage unavailable */ }
}

/** Copy the remembered login into this tab if the tab has no session of its own yet. */
function adoptRememberedSession() {
  if (safeGet(sessionStorage, TOKEN_KEY)) return;
  const token = safeGet(localStorage, TOKEN_KEY);
  const user = safeGet(localStorage, USER_KEY);
  if (token && user) {
    safeSet(sessionStorage, TOKEN_KEY, token);
    safeSet(sessionStorage, USER_KEY, user);
  }
}

/** The JWT for this tab only. */
export function getAuthToken() {
  adoptRememberedSession();
  return safeGet(sessionStorage, TOKEN_KEY);
}

/** Raw serialized user for this tab only. */
export function getStoredUserRaw() {
  adoptRememberedSession();
  return safeGet(sessionStorage, USER_KEY);
}

export function saveSession(token, user, rememberMe = false) {
  const serialized = JSON.stringify(user);
  safeSet(sessionStorage, TOKEN_KEY, token);
  safeSet(sessionStorage, USER_KEY, serialized);
  if (rememberMe) {
    safeSet(localStorage, TOKEN_KEY, token);
    safeSet(localStorage, USER_KEY, serialized);
  }
}

/** Update the cached user for this tab (and the remembered copy if it is the same login). */
export function saveStoredUser(user) {
  const serialized = JSON.stringify(user);
  safeSet(sessionStorage, USER_KEY, serialized);
  const token = safeGet(sessionStorage, TOKEN_KEY);
  if (token && safeGet(localStorage, TOKEN_KEY) === token) {
    safeSet(localStorage, USER_KEY, serialized);
  }
}

/** Sign this tab out. Forgets the remembered login only if it is this tab's login. */
export function clearSession() {
  const token = safeGet(sessionStorage, TOKEN_KEY);
  if (!token || safeGet(localStorage, TOKEN_KEY) === token) {
    safeRemove(localStorage, TOKEN_KEY);
    safeRemove(localStorage, USER_KEY);
  }
  safeRemove(sessionStorage, TOKEN_KEY);
  safeRemove(sessionStorage, USER_KEY);
}

export function authHeader() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
