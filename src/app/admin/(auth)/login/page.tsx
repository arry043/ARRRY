import { redirect } from 'next/navigation';
import { AdminAuthShell } from '@/components/auth/AdminAuthShell';
import { LoginForm } from '@/components/auth/LoginForm';
import {
  getAdminAuthState,
  getSafeAdminRedirectPath,
} from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const evaluation = await getAdminAuthState();

  if (
    evaluation.state === 'AUTHENTICATED_OWNER' ||
    evaluation.state === 'MFA_ENROLLMENT_REQUIRED' ||
    evaluation.state === 'MFA_CHALLENGE_REQUIRED' ||
    evaluation.state === 'DISABLED' ||
    evaluation.state === 'AUTH_SERVICE_UNAVAILABLE'
  ) {
    redirect(getSafeAdminRedirectPath(evaluation.state));
  }

  return (
    <AdminAuthShell
      title="Sign in to ARRRY"
      subtitle="Use your authorized email address to continue."
    >
      <LoginForm />
    </AdminAuthShell>
  );
}
