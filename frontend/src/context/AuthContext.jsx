'use client';

/**
 * AuthContext.jsx — global authentication state.
 *
 * Sign-in and registration go through FastAPI, which verifies credentials with
 * Supabase Auth and returns the Supabase session. Sessions are kept per browser
 * tab (see authStorage.js) and refreshed by apiClient before they expire.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  loginApi, registerApi, logoutApi, getMe, updateMyProfile, formatLoginError,
  completeSignupApi, completePasswordReset,
} from '../services/authService';
import { dispatchAuthSessionChanged, AUTH_SESSION_CHANGED_EVENT } from '../services/authSessionEvents';
import { logAuditEvent, AuditActions } from '../services/auditService';
import {
  getAuthToken, getRefreshToken, getStoredUserRaw, saveSession, saveStoredUser, clearSession, sessionIdOf,
} from '../services/authStorage';
import { startSessionPresence, isSessionUsedByOtherTab } from '../services/sessionPresence';
import { isPortalRole } from '../services/roles';

const AuthContext = createContext(null);

/**
 * End this tab's server session, unless another open tab is signed in with the
 * very same session (adopted "Remember me" login or a duplicated tab): revoking
 * it would sign that tab out as well.
 */
function endServerSession() {
  const token = getAuthToken();
  if (!token) return;
  isSessionUsedByOtherTab(sessionIdOf(token)).then((shared) => {
    if (!shared) logoutApi(token);
  });
}

function tokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return Boolean(payload.exp && payload.exp * 1000 < Date.now());
  } catch {
    return false; // opaque token: let the API decide
  }
}

function readStoredSession() {
  const token = getAuthToken();
  const userRaw = getStoredUserRaw();
  if (!token || !userRaw) return null;
  if (tokenExpired(token) && !getRefreshToken()) return null;
  try {
    const user = JSON.parse(userRaw);
    return isPortalRole(user?.role) ? { token, user } : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((session, rememberMe = false) => {
    clearSession();
    saveSession(session, rememberMe);
    setUser(session.user);
    dispatchAuthSessionChanged();
  }, []);

  const updateStoredUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    saveStoredUser(updatedUser);
    dispatchAuthSessionChanged();
  }, []);

  const updateUser = useCallback(async (partial) => {
    if (!getAuthToken()) return { success: false, error: 'Not signed in' };
    try {
      const fresh = await updateMyProfile(partial);
      updateStoredUser(fresh);
      return { success: true, user: fresh };
    } catch (err) {
      return { success: false, error: err.message || 'Could not save profile' };
    }
  }, [updateStoredUser]);

  const refreshUser = useCallback(async () => {
    if (!getAuthToken()) return null;
    try {
      const freshUser = await getMe();
      if (freshUser) updateStoredUser(freshUser);
      return freshUser;
    } catch {
      return null;
    }
  }, [updateStoredUser]);

  // Rehydrate this tab's session, then confirm it with the API.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const session = readStoredSession();
      if (!session) {
        clearSession();
        if (!cancelled) setIsLoading(false);
        return;
      }
      setUser(session.user);
      try {
        const fresh = await getMe();
        if (!cancelled && fresh) updateStoredUser(fresh);
      } catch (err) {
        if (!cancelled && (err?.status === 401 || err?.status === 404)) {
          clearSession();
          setUser(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [updateStoredUser]);

  // Tell other tabs when they ask whether this tab still uses a session.
  useEffect(() => startSessionPresence(), []);

  useEffect(() => {
    // Sessions are per tab: signing in or out on another tab must not change
    // who is signed in here, so there is deliberately no 'storage' listener.
    const onSessionChanged = () => {
      const session = readStoredSession();
      setUser(session ? session.user : null);
    };
    window.addEventListener(AUTH_SESSION_CHANGED_EVENT, onSessionChanged);
    return () => window.removeEventListener(AUTH_SESSION_CHANGED_EVENT, onSessionChanged);
  }, []);

  const login = useCallback(async (role, email, password, rememberMe = false) => {
    try {
      const session = await loginApi(role, email, password);
      persistSession(session, rememberMe);
      logAuditEvent({
        user: session.user.name, role: session.user.role, action: AuditActions.LOGIN, entity: 'Session', status: 'Success',
      });
      return { success: true, user: session.user };
    } catch (err) {
      logAuditEvent({ user: email, role, action: AuditActions.LOGIN, entity: 'Session', status: 'Failed' });
      return { success: false, error: formatLoginError(err) };
    }
  }, [persistSession]);

  const register = useCallback(async (payload, rememberMe = false) => {
    try {
      const session = await registerApi(payload);
      persistSession(session, rememberMe);
      logAuditEvent({
        user: session.user.name, role: session.user.role, action: 'Register', entity: 'Account', status: 'Success',
      });
      return { success: true, user: session.user };
    } catch (err) {
      logAuditEvent({ user: payload.email, role: payload.role, action: 'Register', entity: 'Account', status: 'Failed' });
      return { success: false, error: err.message || 'Registration failed' };
    }
  }, [persistSession]);

  /** Finish sign-up after the emailed code is verified, and sign this tab in. */
  const completeSignup = useCallback(async (payload) => {
    try {
      const session = await completeSignupApi(payload);
      persistSession(session);
      logAuditEvent({
        user: session.user.name, role: session.user.role, action: 'Register', entity: 'Account', status: 'Success',
      });
      return { success: true, user: session.user };
    } catch (err) {
      return { success: false, error: err.message || 'Could not finish creating your account', status: err.status };
    }
  }, [persistSession]);

  /** Set a new password after the emailed reset code is verified, and sign this tab in. */
  const resetPassword = useCallback(async (token, password) => {
    try {
      const session = await completePasswordReset(token, password);
      persistSession(session);
      return { success: true, user: session.user };
    } catch (err) {
      return { success: false, error: err.message || 'Could not reset the password', status: err.status };
    }
  }, [persistSession]);

  const logout = useCallback(() => {
    if (user) {
      logAuditEvent({ user: user.name, role: user.role, action: AuditActions.LOGOUT, entity: 'Session', status: 'Success' });
    }
    endServerSession();
    setUser(null);
    clearSession();
    dispatchAuthSessionChanged();
  }, [user]);

  /** Switching portals signs this tab out so the other role can sign in. */
  const prepareRoleSwitch = useCallback(() => {
    endServerSession();
    setUser(null);
    clearSession();
    dispatchAuthSessionChanged();
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      completeSignup,
      resetPassword,
      logout,
      prepareRoleSwitch,
      refreshUser,
      updateUser,
    }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
