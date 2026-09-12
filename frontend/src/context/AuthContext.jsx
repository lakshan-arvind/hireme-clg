/**
 * AuthContext.jsx — Global Authentication State
 *
 * JWT-READY: `login()` calls mockAuth which returns a token.
 * Token is stored under config keys. When connecting a real backend,
 * swap mockLogin() for apiClient in mockAuth.js.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mockLogin, mockRegister } from '../services/mockAuth';
import {
  loginApi, registerApi, getMe, updateMyProfile, shouldUseMockAuthFallback, isMockAuthToken, formatLoginError,
} from '../services/authService';
import { ApiError } from '../services/apiClient';
import config from '../config/env';
import { dispatchAuthSessionChanged, AUTH_SESSION_CHANGED_EVENT } from '../services/authSessionEvents';
import { logAuditEvent, AuditActions } from '../services/auditService';

const AuthContext = createContext(null);

function isTokenValid(token) {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

function readStoredSession() {
  const token = sessionStorage.getItem(config.jwtStorageKey) || localStorage.getItem(config.jwtStorageKey);
  const userRaw = sessionStorage.getItem(config.userStorageKey) || localStorage.getItem(config.userStorageKey);
  if (!token || !userRaw || !isTokenValid(token) || isMockAuthToken(token)) {
    return null;
  }
  try {
    return { token, user: JSON.parse(userRaw) };
  } catch {
    return null;
  }
}

function clearStoredSession() {
  localStorage.removeItem(config.jwtStorageKey);
  localStorage.removeItem(config.userStorageKey);
  sessionStorage.removeItem(config.jwtStorageKey);
  sessionStorage.removeItem(config.userStorageKey);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((result, rememberMe = false) => {
    setUser(result.user);
    clearStoredSession();
    localStorage.setItem(config.jwtStorageKey, result.token);
    sessionStorage.setItem(config.jwtStorageKey, result.token);
    sessionStorage.setItem(config.userStorageKey, JSON.stringify(result.user));
    if (rememberMe) {
      localStorage.setItem(config.userStorageKey, JSON.stringify(result.user));
    }
    dispatchAuthSessionChanged();
  }, []);

  const updateStoredUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    const serialized = JSON.stringify(updatedUser);
    const hasSessionUser = sessionStorage.getItem(config.userStorageKey) != null;
    const hasLocalUser = localStorage.getItem(config.userStorageKey) != null;
    const hasSessionToken = sessionStorage.getItem(config.jwtStorageKey) != null;
    const hasLocalToken = localStorage.getItem(config.jwtStorageKey) != null;

    if (hasSessionUser || hasSessionToken) {
      sessionStorage.setItem(config.userStorageKey, serialized);
    }
    if (hasLocalUser || hasLocalToken) {
      localStorage.setItem(config.userStorageKey, serialized);
    }
    dispatchAuthSessionChanged();
  }, []);

  const updateUser = useCallback(async (partial) => {
    const token = sessionStorage.getItem(config.jwtStorageKey) || localStorage.getItem(config.jwtStorageKey);
    if (token && !isMockAuthToken(token)) {
      try {
        const fresh = await updateMyProfile(partial);
        updateStoredUser(fresh);
        return { success: true, user: fresh };
      } catch (err) {
        return { success: false, error: err.message || 'Could not save profile' };
      }
    }
    if (!user) return { success: false, error: 'Not signed in' };
    const merged = { ...user, ...partial };
    updateStoredUser(merged);
    return { success: true, user: merged };
  }, [user, updateStoredUser]);

  const refreshUser = useCallback(async () => {
    const token = sessionStorage.getItem(config.jwtStorageKey) || localStorage.getItem(config.jwtStorageKey);
    if (!token || isMockAuthToken(token)) return null;
    try {
      const freshUser = await getMe();
      if (freshUser) updateStoredUser(freshUser);
      return freshUser;
    } catch {
      return null;
    }
  }, [updateStoredUser]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = readStoredSession();
        if (!session) {
          clearStoredSession();
          return;
        }
        setUser(session.user);
        const fresh = await getMe().catch(() => null);
        if (!cancelled && fresh) {
          updateStoredUser(fresh);
        }
      } catch {
        clearStoredSession();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [updateStoredUser]);

  useEffect(() => {
    const syncFromStorage = () => {
      const session = readStoredSession();
      if (!session) {
        setUser(null);
        return;
      }
      setUser(session.user);
    };

    const onStorage = (e) => {
      if (e.key === config.jwtStorageKey || e.key === config.userStorageKey) {
        syncFromStorage();
      }
    };
    const onSessionChanged = () => syncFromStorage();
    const onFocus = () => syncFromStorage();

    window.addEventListener('storage', onStorage);
    window.addEventListener(AUTH_SESSION_CHANGED_EVENT, onSessionChanged);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(AUTH_SESSION_CHANGED_EVENT, onSessionChanged);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const login = useCallback(async (role, email, password, rememberMe = false) => {
    let result;
    try {
      const apiResult = await loginApi(role, email, password);
      result = { success: true, user: apiResult.user, token: apiResult.token };
    } catch (err) {
      const apiUnreachable = err instanceof ApiError && err.status === 0;
      if (shouldUseMockAuthFallback() || apiUnreachable) {
        const mockResult = await mockLogin(role, email, password);
        if (mockResult.success) {
          result = mockResult;
        } else {
          result = {
            success: false,
            error: formatLoginError(err) || mockResult.error || 'Login failed.',
          };
        }
      } else {
        result = {
          success: false,
          error: formatLoginError(err),
        };
      }
    }
    if (result.success) {
      persistSession(result, rememberMe);
      logAuditEvent({
        user: result.user.name,
        role: result.user.role,
        action: AuditActions.LOGIN,
        entity: 'Session',
        status: 'Success',
      });
    } else {
      logAuditEvent({
        user: email,
        role: role || 'unknown',
        action: AuditActions.LOGIN,
        entity: 'Session',
        status: 'Failed',
      });
    }
    return { success: result.success, error: result.error };
  }, [persistSession]);

  const register = useCallback(async (payload, rememberMe = false) => {
    let result;
    try {
      const apiResult = await registerApi(payload);
      result = { success: true, user: apiResult.user, token: apiResult.token };
    } catch (err) {
      if (shouldUseMockAuthFallback()) {
        result = await mockRegister(payload);
        if (!result.success) {
          result = { success: false, error: err.message || result.error || 'Registration failed' };
        }
      } else {
        result = { success: false, error: err.message || 'Registration failed' };
      }
    }

    if (result.success) {
      persistSession(result, rememberMe);
      logAuditEvent({
        user: result.user.name,
        role: result.user.role,
        action: 'Register',
        entity: 'Account',
        status: 'Success',
      });
    } else {
      logAuditEvent({
        user: payload.email,
        role: payload.role || 'unknown',
        action: 'Register',
        entity: 'Account',
        status: 'Failed',
      });
    }
    return { success: result.success, error: result.error };
  }, [persistSession]);

  const logout = useCallback(() => {
    if (user) {
      logAuditEvent({
        user: user.name,
        role: user.role,
        action: AuditActions.LOGOUT,
        entity: 'Session',
        status: 'Success',
      });
    }
    setUser(null);
    clearStoredSession();
  }, [user]);

  /** Prepare role switch — requires re-authentication for security */
  const prepareRoleSwitch = useCallback(() => {
    if (user) {
      logAuditEvent({
        user: user.name,
        role: user.role,
        action: 'Role Switch Initiated',
        entity: 'Session',
        status: 'Success',
      });
    }
    setUser(null);
    clearStoredSession();
    dispatchAuthSessionChanged();
  }, [user]);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated, isLoading, login, register, logout, prepareRoleSwitch, refreshUser, updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
