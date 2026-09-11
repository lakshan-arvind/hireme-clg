/**
 * AuthContext.jsx — Global Authentication State
 *
 * JWT-READY: `login()` calls mockAuth which returns a token.
 * Token is stored under config keys. When connecting a real backend,
 * swap mockLogin() for apiClient in mockAuth.js.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mockLogin, mockRegister } from '../services/mockAuth';
import { loginApi, registerApi, getMe, shouldUseMockAuth } from '../services/authService';
import config from '../config/env';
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
  if (!token || !userRaw || !isTokenValid(token)) {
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

  useEffect(() => {
    try {
      const session = readStoredSession();
      if (session) setUser(session.user);
      else clearStoredSession();
    } catch {
      clearStoredSession();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const persistSession = useCallback((result, rememberMe = false) => {
    setUser(result.user);
    clearStoredSession();
    localStorage.setItem(config.jwtStorageKey, result.token);
    sessionStorage.setItem(config.jwtStorageKey, result.token);
    sessionStorage.setItem(config.userStorageKey, JSON.stringify(result.user));
    if (rememberMe) {
      localStorage.setItem(config.userStorageKey, JSON.stringify(result.user));
    }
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
  }, []);

  const refreshUser = useCallback(async () => {
    if (shouldUseMockAuth()) return null;
    try {
      const freshUser = await getMe();
      if (freshUser) updateStoredUser(freshUser);
      return freshUser;
    } catch {
      return null;
    }
  }, [updateStoredUser]);

  const login = useCallback(async (role, email, password, rememberMe = false) => {
    let result;
    if (shouldUseMockAuth()) {
      result = await mockLogin(role, email, password);
    } else {
      try {
        const apiResult = await loginApi(role, email, password);
        result = { success: true, user: apiResult.user, token: apiResult.token };
      } catch (err) {
        const mockResult = await mockLogin(role, email, password);
        if (mockResult.success) {
          result = mockResult;
        } else {
          result = {
            success: false,
            error: err.message || 'Login failed. Start the backend (python main.py) or check credentials.',
          };
        }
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
    if (shouldUseMockAuth()) {
      result = await mockRegister(payload);
    } else {
      try {
        const apiResult = await registerApi(payload);
        result = { success: true, user: apiResult.user, token: apiResult.token };
      } catch (err) {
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
  }, [user]);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, logout, prepareRoleSwitch, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
