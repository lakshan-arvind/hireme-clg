/**
 * env.js — Centralized environment configuration.
 * Never put secrets here; only VITE_* public vars.
 */

export const config = {
  appTitle: import.meta.env.VITE_APP_TITLE || 'HireMe',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  // In dev, use Vite proxy (/api/v1 → backend). Override via VITE_API_BASE_URL if needed.
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL
    || (import.meta.env.DEV ? '/api/v1' : 'http://127.0.0.1:8000/api/v1'),
  enableMockData: import.meta.env.VITE_ENABLE_MOCK_DATA !== 'false',
  aiModel: import.meta.env.VITE_AI_MODEL || 'HireMe-AI-v1',
  maxResumeSizeMb: Number(import.meta.env.VITE_MAX_RESUME_SIZE_MB) || 10,
  supportedFileTypes: (import.meta.env.VITE_SUPPORTED_FILE_TYPES || 'pdf,doc,docx').split(','),
  jwtStorageKey: 'hireme_auth_token',
  userStorageKey: 'hireme_auth_user',
};

export default config;
