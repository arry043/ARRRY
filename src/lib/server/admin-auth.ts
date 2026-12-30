import 'server-only';
import { redirect } from 'next/navigation';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '@/types/database.generated';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import {
  getAdminSupabaseConfig,
  getContactFeatureConfig,
  getResourcesFeatureConfig,
} from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export type AdminAuthState =
  | 'DISABLED'
  | 'UNAUTHENTICATED'
  | 'UNAUTHORIZED_USER'
  | 'OWNER_INACTIVE'
  | 'INVALID_AUTH_METHOD'
  | 'AUTHENTICATED_OWNER'
  | 'AUTH_SERVICE_UNAVAILABLE';

export interface AdminAuthEvaluation {
  state: AdminAuthState;
  user: User | null;
  authMethod: 'otp' | null;
  supabase: SupabaseClient<Database> | null;
}

const ALLOWLISTED_AUTH_ROUTES: Record<AdminAuthState, string> = {
  DISABLED: '/admin/auth-error?reason=disabled',
  UNAUTHENTICATED: '/admin/login',
  UNAUTHORIZED_USER: '/admin/auth-error?reason=unauthorized',
  OWNER_INACTIVE: '/admin/auth-error?reason=inactive',
  INVALID_AUTH_METHOD: '/admin/auth-error?reason=method',
  AUTHENTICATED_OWNER: '/admin',
  AUTH_SERVICE_UNAVAILABLE: '/admin/auth-error?reason=unavailable',
};

export function getSafeAdminRedirectPath(state: AdminAuthState): string {
  return ALLOWLISTED_AUTH_ROUTES[state];
}

export function hasEmailOtpAmr(amr: unknown): boolean {
  if (!Array.isArray(amr)) return false;
  return amr.some((entry) => {
    if (typeof entry === 'string') return entry === 'otp';
    if (entry && typeof entry === 'object') {
      return (entry as { method?: unknown }).method === 'otp';
    }
    return false;
  });
}

export async function getVerifiedUser(
  supabase: SupabaseClient<Database>,
): Promise<{ user: User | null; serviceUnavailable: boolean }> {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      const status = (error as { status?: number }).status;
      if (status && status >= 500) {
        return { user: null, serviceUnavailable: true };
      }
      return { user: null, serviceUnavailable: false };
    }
    return { user: data.user ?? null, serviceUnavailable: false };
  } catch (err) {
    logger.error('Supabase getUser() failed', { error: err });
    return { user: null, serviceUnavailable: true };
  }
}

export async function getAdminAuthState(
  source: Record<string, string | undefined> = process.env,
): Promise<AdminAuthEvaluation> {
  const features = getResourcesFeatureConfig(source);
  const contactFeatures = getContactFeatureConfig(source);
  if (!features.resourcesEnabled && !contactFeatures.contactQueryManagementEnabled) {
    return {
      state: 'DISABLED',
      user: null,
      authMethod: null,
      supabase: null,
    };
  }

  let adminConfig;
  let supabase: SupabaseClient<Database> | null;
  try {
    adminConfig = getAdminSupabaseConfig(source);
    supabase = await createServerSupabaseClient(source);
  } catch (err) {
    logger.error('Admin Supabase configuration unavailable', { error: err });
    return {
      state: 'AUTH_SERVICE_UNAVAILABLE',
      user: null,
      authMethod: null,
      supabase: null,
    };
  }

  if (!adminConfig || !supabase) {
    return {
      state: 'DISABLED',
      user: null,
      authMethod: null,
      supabase: null,
    };
  }

  const { user, serviceUnavailable } = await getVerifiedUser(supabase);
  if (serviceUnavailable) {
    return {
      state: 'AUTH_SERVICE_UNAVAILABLE',
      user: null,
      authMethod: null,
      supabase,
    };
  }

  if (!user) {
    return {
      state: 'UNAUTHENTICATED',
      user: null,
      authMethod: null,
      supabase,
    };
  }

  // 1. Verify exact owner UUID match
  if (user.id !== adminConfig.adminUserId) {
    logger.warn('Admin authorization denied: non-owner user attempted access');
    return {
      state: 'UNAUTHORIZED_USER',
      user,
      authMethod: null,
      supabase,
    };
  }

  // 2. Verify trusted session authentication method (Email OTP only)
  let claimsData: { claims?: { amr?: unknown; is_anonymous?: boolean } } | null = null;
  let claimsErr: unknown = null;
  try {
    const res = await supabase.auth.getClaims();
    claimsData = res.data as { claims?: { amr?: unknown; is_anonymous?: boolean } } | null;
    claimsErr = res.error;
  } catch (err) {
    claimsErr = err;
  }

  if (claimsErr || !claimsData?.claims) {
    logger.error('Failed to verify session claims', { error: claimsErr });
    return {
      state: 'AUTH_SERVICE_UNAVAILABLE',
      user,
      authMethod: null,
      supabase,
    };
  }

  if (claimsData.claims.is_anonymous || !hasEmailOtpAmr(claimsData.claims.amr)) {
    logger.warn('Admin authorization denied: session did not authenticate via email OTP');
    return {
      state: 'INVALID_AUTH_METHOD',
      user,
      authMethod: null,
      supabase,
    };
  }

  // 3. Verify active admin_users record via RLS self-read
  const { data: adminRow, error: adminErr } = await supabase
    .from('admin_users')
    .select('id, role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (adminErr) {
    logger.error('Failed to query admin_users record', { error: adminErr });
    return {
      state: 'AUTH_SERVICE_UNAVAILABLE',
      user,
      authMethod: null,
      supabase,
    };
  }

  if (!adminRow || !adminRow.is_active || adminRow.role !== 'owner') {
    logger.warn('Admin authorization denied: owner record missing or inactive');
    return {
      state: 'OWNER_INACTIVE',
      user,
      authMethod: null,
      supabase,
    };
  }

  return {
    state: 'AUTHENTICATED_OWNER',
    user,
    authMethod: 'otp',
    supabase,
  };
}

/**
 * Full administrative page guard (requires verified owner + Email OTP session + active DB row).
 */
export async function requireAdmin(): Promise<
  AdminAuthEvaluation & { user: User; supabase: SupabaseClient<Database> }
> {
  const evaluation = await getAdminAuthState();
  if (
    evaluation.state === 'AUTHENTICATED_OWNER' &&
    evaluation.user &&
    evaluation.supabase
  ) {
    return {
      ...evaluation,
      user: evaluation.user,
      supabase: evaluation.supabase,
    };
  }

  redirect(getSafeAdminRedirectPath(evaluation.state));
}

/**
 * Full administrative guard for Server Actions and Route Handlers.
 * Throws structured AppError instead of redirecting.
 */
export async function requireAdminAction(): Promise<
  AdminAuthEvaluation & { user: User; supabase: SupabaseClient<Database> }
> {
  const evaluation = await getAdminAuthState();
  if (
    evaluation.state === 'AUTHENTICATED_OWNER' &&
    evaluation.user &&
    evaluation.supabase
  ) {
    return {
      ...evaluation,
      user: evaluation.user,
      supabase: evaluation.supabase,
    };
  }

  if (
    evaluation.state === 'DISABLED' ||
    evaluation.state === 'AUTH_SERVICE_UNAVAILABLE'
  ) {
    throw new AppError(
      'CONFIGURATION_ERROR',
      'Administration authentication service is currently unavailable.',
      503,
    );
  }

  throw new AppError(
    'VALIDATION_ERROR',
    'Valid owner email OTP authentication is required.',
    evaluation.state === 'UNAUTHENTICATED' ? 401 : 403,
  );
}
