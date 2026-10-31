/**
 * env.js — Centralized public configuration.
 * Only NEXT_PUBLIC_* values belong here; they are inlined into the browser bundle.
 * The Supabase service-role key must never appear in the frontend.
 */

export const config = {
  appTitle: process.env.NEXT_PUBLIC_APP_TITLE || 'HireMe',
  appVersion: process.env.NEXT_PUBLIC_APP_VERSION || '2.0.0',
  // Default: same-origin /api/v1, forwarded to FastAPI by next.config.mjs rewrites.
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1',
  // Live API by default. Set NEXT_PUBLIC_ENABLE_MOCK_DATA=true for an offline demo with seeded data.
  enableMockData: process.env.NEXT_PUBLIC_ENABLE_MOCK_DATA === 'true',
  aiModel: process.env.NEXT_PUBLIC_AI_MODEL || 'HireMe-AI-v1',
  maxResumeSizeMb: Number(process.env.NEXT_PUBLIC_MAX_RESUME_SIZE_MB) || 10,
  supportedFileTypes: (process.env.NEXT_PUBLIC_SUPPORTED_FILE_TYPES || 'pdf,doc,docx').split(','),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabasePublishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  isDev: process.env.NODE_ENV !== 'production',
  jwtStorageKey: 'hireme_auth_token',
  refreshStorageKey: 'hireme_refresh_token',
  expiresAtStorageKey: 'hireme_token_expires_at',
  userStorageKey: 'hireme_auth_user',
};

export const isSupabaseConfigured = Boolean(config.supabaseUrl && config.supabasePublishableKey);

export default config;
