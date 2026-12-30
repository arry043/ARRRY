import { redirect } from 'next/navigation';
import {
  getAdminAuthState,
  getSafeAdminRedirectPath,
} from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

/**
 * Obsolete MFA routes (/admin/mfa/setup, /admin/mfa/verify) safely redirect
 * unauthenticated requests to /admin/login and authorized owners to /admin.
 */
export default async function ObsoleteMfaRedirectPage() {
  const evaluation = await getAdminAuthState();
  redirect(getSafeAdminRedirectPath(evaluation.state));
}
