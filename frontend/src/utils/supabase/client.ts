import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { config, isSupabaseConfigured } from '@/config/env';

let browserClient: SupabaseClient | null = null;

/**
 * Browser Supabase client (publishable/anon key only).
 *
 * HireMe's data access goes through the FastAPI backend, which owns business
 * rules and authorization. In the browser this client is used for Supabase Auth
 * flows that must run client-side, such as password recovery.
 */
export function createClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) {
    browserClient = createBrowserClient(config.supabaseUrl, config.supabasePublishableKey);
  }
  return browserClient;
}
