/**
 * sessionPresence.js — lets a tab ask the other open tabs whether they still use
 * a given Supabase session before it revokes that session on sign-out.
 *
 * Tabs normally each have their own session (each one signed in separately). They
 * share one only when a new tab adopted the remembered ("Remember me") login or a
 * tab was duplicated. Revoking a shared session would sign those other tabs out
 * too, so in that case the tab only forgets its own copy.
 */
import { getAuthToken, sessionIdOf } from './authStorage';

const CHANNEL = 'hireme:auth-sessions';
const TAB_ID = Math.random().toString(36).slice(2) + Date.now().toString(36);
const hasChannel = () => typeof BroadcastChannel !== 'undefined';

let listener = null;

/** Answer other tabs' "who uses this session?" questions. Returns a stop function. */
export function startSessionPresence() {
  if (!hasChannel() || listener) return () => {};
  listener = new BroadcastChannel(CHANNEL);
  listener.onmessage = (event) => {
    const msg = event.data || {};
    if (msg.type !== 'who-uses' || msg.tabId === TAB_ID || !msg.sessionId) return;
    if (sessionIdOf(getAuthToken()) === msg.sessionId) {
      listener.postMessage({ type: 'in-use', nonce: msg.nonce, tabId: TAB_ID });
    }
  };
  return () => {
    listener?.close();
    listener = null;
  };
}

/** Resolve true if another open tab of this browser is signed in with `sessionId`. */
export function isSessionUsedByOtherTab(sessionId, waitMs = 300) {
  if (!sessionId || !hasChannel()) return Promise.resolve(false);
  return new Promise((resolve) => {
    const channel = new BroadcastChannel(CHANNEL);
    const nonce = Math.random().toString(36).slice(2);
    let timer = null;
    const finish = (inUse) => {
      clearTimeout(timer);
      channel.close();
      resolve(inUse);
    };
    channel.onmessage = (event) => {
      if (event.data?.type === 'in-use' && event.data.nonce === nonce) finish(true);
    };
    timer = setTimeout(() => finish(false), waitMs);
    channel.postMessage({ type: 'who-uses', sessionId, nonce, tabId: TAB_ID });
  });
}
