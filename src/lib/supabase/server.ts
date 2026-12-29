import 'server-only';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.generated';
import { getPublicSupabaseConfig } from '@/lib/supabase/config';

/**
 * Per-request authenticated SSR Supabase client for Server Components,
 * Server Actions, and Route Handlers.
 * - Uses Next.js 15 async `cookies()`.
 * - Safely ignores `setAll` in read-only Server Component contexts.
 * - Returns `null` when `RESOURCES_ENABLED` is `false`.
 */
export async function createServerSupabaseClient(
  source: Record<string, string | undefined> = process.env,
): Promise<SupabaseClient<Database> | null> {
  const config = getPublicSupabaseConfig(source);
  if (!config) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a read-only Server Component; middleware handles session refresh.
        }
      },
    },
  });
}
