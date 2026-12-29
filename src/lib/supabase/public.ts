import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.generated';
import { getPublicSupabaseConfig } from '@/lib/supabase/config';

/**
 * Lazy, stateless public Supabase client for read-only public projections.
 * - Uses publishable credentials only (never service-role).
 * - Never persists sessions, refreshes tokens, or touches cookies.
 * - Returns `null` when `RESOURCES_ENABLED` is `false`.
 */
export function createPublicSupabaseClient(
  source: Record<string, string | undefined> = process.env,
): SupabaseClient<Database> | null {
  const config = getPublicSupabaseConfig(source);
  if (!config) {
    return null;
  }

  return createClient<Database>(config.url, config.publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
