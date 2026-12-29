import { redirect } from 'next/navigation';
import { AdminAuthShell } from '@/components/auth/AdminAuthShell';
import { MfaVerifyForm } from '@/components/auth/MfaVerifyForm';
import {
  getSafeAdminRedirectPath,
  requireOwnerIdentity,
} from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminMfaVerifyPage() {
  const evaluation = await requireOwnerIdentity();
  if (evaluation.state !== 'MFA_CHALLENGE_REQUIRED') {
    redirect(getSafeAdminRedirectPath(evaluation.state));
  }

  return (
    <AdminAuthShell
      title="Two-step verification"
      subtitle="Enter the code from your authenticator app."
    >
      <MfaVerifyForm />
    </AdminAuthShell>
  );
}
