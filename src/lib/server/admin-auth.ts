import 'server-only';
import { redirect } from 'next/navigation';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '@/types/database.generated';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { getAdminSupabaseConfig, getResourcesFeatureConfig } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export type AdminAuthState =
  | 'DISABLED'
  | 'UNAUTHENTICATED'
  | 'UNAUTHORIZED_USER'
  | 'OWNER_INACTIVE'
  | 'MFA_ENROLLMENT_REQUIRED'
  | 'MFA_CHALLENGE_REQUIRED'
  | 'AUTHENTICATED_OWNER'
  | 'AUTH_SERVICE_UNAVAILABLE';

export interface AdminAuthEvaluation {
  state: AdminAuthState;
  user: User | null;
  aal: 'aal1' | 'aal2' | null;
  verifiedFactorId: string | null;
  unverifiedFactorIds: string[];
  mfaBootstrapEnabled: boolean;
  supabase: SupabaseClient<Database> | null;
}

const ALLOWLISTED_AUTH_ROUTES: Record<AdminAuthState, string> = {
  DISABLED: '/admin/auth-error?reason=disabled',
  UNAUTHENTICATED: '/admin/login',
  UNAUTHORIZED_USER: '/admin/auth-error?reason=unauthorized',
  OWNER_INACTIVE: '/admin/auth-error?reason=inactive',
  MFA_ENROLLMENT_REQUIRED: '/admin/mfa/setup',
  MFA_CHALLENGE_REQUIRED: '/admin/mfa/verify',
  AUTHENTICATED_OWNER: '/admin',
  AUTH_SERVICE_UNAVAILABLE: '/admin/auth-error?reason=unavailable',
};

export function getSafeAdminRedirectPath(state: AdminAuthState): string {
  return ALLOWLISTED_AUTH_ROUTES[state];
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
  if (!features.resourcesEnabled) {
    return {
      state: 'DISABLED',
      user: null,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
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
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
      supabase: null,
    };
  }

  if (!adminConfig || !supabase) {
    return {
      state: 'DISABLED',
      user: null,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
      supabase: null,
    };
  }

  const { user, serviceUnavailable } = await getVerifiedUser(supabase);
  if (serviceUnavailable) {
    return {
      state: 'AUTH_SERVICE_UNAVAILABLE',
      user: null,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
      supabase,
    };
  }

  if (!user) {
    return {
      state: 'UNAUTHENTICATED',
      user: null,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
      supabase,
    };
  }

  // 1. Verify exact owner UUID match
  if (user.id !== adminConfig.adminUserId) {
    logger.warn('Admin authorization denied: non-owner user attempted access');
    return {
      state: 'UNAUTHORIZED_USER',
      user,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
      supabase,
    };
  }

  // 2. Verify active admin_users record via RLS self-read
  const { data: adminRow, error: adminErr } = await supabase
    .from('admin_users')
    .select('id, role, is_active, mfa_bootstrap_enabled')
    .eq('id', user.id)
    .maybeSingle();

  if (adminErr) {
    logger.error('Failed to query admin_users record', { error: adminErr });
    return {
      state: 'AUTH_SERVICE_UNAVAILABLE',
      user,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
      supabase,
    };
  }

  if (!adminRow || !adminRow.is_active || adminRow.role !== 'owner') {
    logger.warn('Admin authorization denied: owner record missing or inactive');
    return {
      state: 'OWNER_INACTIVE',
      user,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: false,
      supabase,
    };
  }

  // 3. Evaluate MFA assurance & enrolled TOTP factors
  const [{ data: aalData, error: aalErr }, { data: factorsData, error: factorsErr }] =
    await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);

  if (aalErr || factorsErr || !aalData) {
    logger.error('Failed to evaluate MFA assurance level', {
      aalErr,
      factorsErr,
    });
    return {
      state: 'AUTH_SERVICE_UNAVAILABLE',
      user,
      aal: null,
      verifiedFactorId: null,
      unverifiedFactorIds: [],
      mfaBootstrapEnabled: adminRow.mfa_bootstrap_enabled,
      supabase,
    };
  }

  const totpFactors = (factorsData?.all ?? []).filter(
    (f) => f.factor_type === 'totp',
  );
  const verifiedFactor = totpFactors.find((f) => f.status === 'verified') ?? null;
  const unverifiedFactorIds = totpFactors
    .filter((f) => f.status !== 'verified')
    .map((f) => f.id);

  const currentLevel = (aalData.currentLevel as 'aal1' | 'aal2' | null) ?? 'aal1';

  if (currentLevel === 'aal2' && verifiedFactor) {
    return {
      state: 'AUTHENTICATED_OWNER',
      user,
      aal: 'aal2',
      verifiedFactorId: verifiedFactor.id,
      unverifiedFactorIds,
      mfaBootstrapEnabled: adminRow.mfa_bootstrap_enabled,
      supabase,
    };
  }

  if (verifiedFactor) {
    return {
      state: 'MFA_CHALLENGE_REQUIRED',
      user,
      aal: currentLevel,
      verifiedFactorId: verifiedFactor.id,
      unverifiedFactorIds,
      mfaBootstrapEnabled: adminRow.mfa_bootstrap_enabled,
      supabase,
    };
  }

  // No verified factor exists: only allow enrollment during controlled bootstrap window
  if (!adminRow.mfa_bootstrap_enabled) {
    logger.warn('MFA factor missing and bootstrap window is closed');
    return {
      state: 'OWNER_INACTIVE',
      user,
      aal: currentLevel,
      verifiedFactorId: null,
      unverifiedFactorIds,
      mfaBootstrapEnabled: false,
      supabase,
    };
  }

  return {
    state: 'MFA_ENROLLMENT_REQUIRED',
    user,
    aal: currentLevel,
    verifiedFactorId: null,
    unverifiedFactorIds,
    mfaBootstrapEnabled: true,
    supabase,
  };
}

/**
 * Restricted owner identity guard for MFA setup/challenge pages (permits AAL1).
 * Redirects unauthorized, inactive, or unauthenticated requests safely.
 */
export async function requireOwnerIdentity(): Promise<AdminAuthEvaluation> {
  const evaluation = await getAdminAuthState();
  if (
    evaluation.state === 'MFA_ENROLLMENT_REQUIRED' ||
    evaluation.state === 'MFA_CHALLENGE_REQUIRED' ||
    evaluation.state === 'AUTHENTICATED_OWNER'
  ) {
    return evaluation;
  }

  redirect(getSafeAdminRedirectPath(evaluation.state));
}

/**
 * Full administrative page guard (requires verified owner + active DB row + AAL2 MFA).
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
    'Valid owner MFA authentication is required.',
    evaluation.state === 'UNAUTHENTICATED' ? 401 : 403,
  );
}
