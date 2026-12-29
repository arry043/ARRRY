import { redirect } from 'next/navigation';
import { AdminAuthShell } from '@/components/auth/AdminAuthShell';
import { MfaSetupForm } from '@/components/auth/MfaSetupForm';
import { StatePanel } from '@/components/ui/StatePanel';
import {
  getSafeAdminRedirectPath,
  requireOwnerIdentity,
} from '@/lib/server/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminMfaSetupPage() {
  const evaluation = await requireOwnerIdentity();
  if (
    evaluation.state !== 'MFA_ENROLLMENT_REQUIRED' ||
    !evaluation.supabase
  ) {
    redirect(getSafeAdminRedirectPath(evaluation.state));
  }

  // Clean up any abandoned unverified factors before enrolling a fresh TOTP factor
  for (const staleId of evaluation.unverifiedFactorIds) {
    await evaluation.supabase.auth.mfa.unenroll({ factorId: staleId });
  }

  const { data: enrolled, error } = await evaluation.supabase.auth.mfa.enroll({
    factorType: 'totp',
    friendlyName: 'ARRRY Owner Authenticator',
  });

  if (error || !enrolled || enrolled.type !== 'totp') {
    return (
      <AdminAuthShell
        title="Set up your authenticator"
        subtitle="Unable to initialize authenticator enrollment right now."
      >
        <StatePanel
          variant="error"
          title="Enrollment unavailable"
          description="Please refresh the page or sign in again to retry authenticator setup."
        />
      </AdminAuthShell>
    );
  }

  return (
    <AdminAuthShell
      title="Set up your authenticator"
      subtitle="Scan this QR code using your authenticator app."
    >
      <MfaSetupForm
        factorId={enrolled.id}
        qrCodeDataUrl={enrolled.totp.qr_code}
        manualSecret={enrolled.totp.secret}
      />
    </AdminAuthShell>
  );
}
