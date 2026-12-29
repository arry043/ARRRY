import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getPublicSupabaseConfig } from '@/lib/supabase/config';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, private, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
} as const;

function applyPrivateHeaders(response: NextResponse): NextResponse {
  response.headers.set('Cache-Control', NO_STORE_HEADERS['Cache-Control']);
  response.headers.set('X-Robots-Tag', NO_STORE_HEADERS['X-Robots-Tag']);
  return response;
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  let config;
  try {
    config = getPublicSupabaseConfig();
  } catch {
    return applyPrivateHeaders(response);
  }

  if (!config) {
    return applyPrivateHeaders(response);
  }

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Refresh session tokens if expired; authoritative authorization happens in Server Components/Actions.
  try {
    await supabase.auth.getUser();
  } catch {
    // Fail closed inside requireAdmin() / getAdminAuthState()
  }

  return applyPrivateHeaders(response);
}

export const config = {
  matcher: ['/admin/:path*', '/auth/:path*'],
};
