/** Cross-cutting auth session events (apiClient → React). */

export const AUTH_FORBIDDEN_EVENT = 'hireme:auth-forbidden';
export const AUTH_SESSION_CHANGED_EVENT = 'hireme:auth-session-changed';

export function dispatchAuthForbidden(message) {
  window.dispatchEvent(new CustomEvent(AUTH_FORBIDDEN_EVENT, { detail: { message } }));
}

export function dispatchAuthSessionChanged() {
  window.dispatchEvent(new CustomEvent(AUTH_SESSION_CHANGED_EVENT));
}
