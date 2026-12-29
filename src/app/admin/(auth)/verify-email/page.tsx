import { redirect } from 'next/navigation';
import { AdminAuthShell } from '@/components/auth/AdminAuthShell';
import { OtpVerifyForm } from '@/components/auth/OtpVerifyForm';
import {
  getAdminAuthState,
  getSafeAdminRedirectPath,
} from '@/lib/server/admin-auth';
import { readOtpFlowCookie } from '@/lib/server/admin-auth-actions';
import { AUTH_RATE_LIMITS } from '@/lib/server/admin-rate-limit';

export const dynamic = 'force-dynamic';

export default async function AdminVerifyEmailPage() {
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

  const flow = await readOtpFlowCookie();
  if (!flow) {
    redirect('/admin/login');
  }

  const elapsedMs = Date.now() - flow.sentAt;
  const remainingSeconds = Math.max(
    0,
    Math.ceil((AUTH_RATE_LIMITS.otpResendCooldownMs - elapsedMs) / 1000),
  );

  return (
    <AdminAuthShell
      title="Check your email"
      subtitle="Enter the verification code sent to your email address."
    >
      <OtpVerifyForm initialCooldownSeconds={remainingSeconds} />
    </AdminAuthShell>
  );
}
