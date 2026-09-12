/**
 * apiClient.js — HTTP client abstraction for future FastAPI integration.
 * When VITE_ENABLE_MOCK_DATA=true, callers should use mock services instead.
 */

import config from '../config/env';
import { isMockAuthToken } from './authService';
import { dispatchAuthForbidden } from './authSessionEvents';

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function getAuthToken() {
  const token = localStorage.getItem(config.jwtStorageKey) || sessionStorage.getItem(config.jwtStorageKey);
  if (token && isMockAuthToken(token)) {
    return null;
  }
  return token;
}

/**
 * Generic fetch wrapper — ready for production backend.
 * @param {string} path - API path relative to base URL (e.g. '/auth/login')
 * @param {RequestInit & { body?: object }} options
 */
export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const url = `${config.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  let response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Cannot reach the API. Start the backend (python main.py) and try again.',
      0,
      null,
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = typeof data?.detail === 'string'
      ? data.detail
      : Array.isArray(data?.detail)
        ? data.detail.map((d) => d.msg || d.message || JSON.stringify(d)).join(', ')
        : data?.message;
    const message = detail || 'Request failed';
    if (
      response.status === 403
      && typeof message === 'string'
      && /insufficient permissions/i.test(message)
    ) {
      dispatchAuthForbidden(message);
    }
    if (response.status === 401 && getAuthToken()) {
      dispatchAuthForbidden('Your session expired. Please sign in again.');
    }
    throw new ApiError(message, response.status, data);
  }

  return data;
}

/**
 * Upload multipart/form-data (e.g. resume files).
 */
export async function uploadFile(path, file, query = {}) {
  const qs = new URLSearchParams(query).toString();
  const url = `${config.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}${qs ? `?${qs}` : ''}`;
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {}),
    },
    body: formData,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = typeof data?.detail === 'string' ? data.detail : data?.message;
    throw new ApiError(detail || 'Upload failed', response.status, data);
  }

  return data;
}

export function getFileUrl(relativePath) {
  if (!relativePath) return null;
  if (relativePath.startsWith('http')) return relativePath;
  const base = config.apiBaseUrl.replace(/\/api\/v1\/?$/, '');
  return `${base}${relativePath.startsWith('/') ? relativePath : `/${relativePath}`}`;
}

export function isMockMode() {
  return config.enableMockData;
}

export default { apiRequest, uploadFile, getFileUrl, isMockMode, ApiError };
