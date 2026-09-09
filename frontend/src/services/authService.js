import { apiRequest } from './apiClient';
import config from '../config/env';

export async function loginApi(role, email, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password, role },
  });
  return {
    success: true,
    token: data.access_token,
    user: data.user,
  };
}

export async function registerApi(payload) {
  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
  });
  return {
    success: true,
    token: data.access_token,
    user: data.user,
  };
}

export async function getMe() {
  const data = await apiRequest('/auth/me');
  return data.user;
}

export function shouldUseMockAuth() {
  return config.enableMockData;
}
