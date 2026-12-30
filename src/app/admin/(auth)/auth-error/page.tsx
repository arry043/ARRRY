import { AdminAuthShell } from '@/components/auth/AdminAuthShell';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatePanel } from '@/components/ui/StatePanel';
import { signOutAdminAction } from '@/lib/server/admin-auth-actions';

export const dynamic = 'force-dynamic';

const ERROR_COPY: Record<
  string,
  { title: string; description: string; showSignOut: boolean }
> = {
  disabled: {
    title: 'Administration disabled',
    description:
      'Resources administration is currently disabled in this environment.',
    showSignOut: false,
  },
  unauthorized: {
    title: 'Access denied',
    description:
      'This account is not authorized to access ARRRY administration.',
    showSignOut: true,
  },
  inactive: {
    title: 'Administrator access inactive',
    description:
      'Owner authorization is currently inactive or requires recovery.',
    showSignOut: true,
  },
  method: {
    title: 'Unsupported sign-in method',
    description:
      'ARRRY administration requires signing in with a verified email OTP code.',
    showSignOut: true,
  },
  unavailable: {
    title: 'Authentication service unavailable',
    description:
      'Unable to reach the authentication service right now. The public website remains operational.',
    showSignOut: false,
  },
  expired: {
    title: 'Session expired',
    description: 'Your authentication session has expired. Please sign in again.',
    showSignOut: false,
  },
};

export default async function AdminAuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const copy = ERROR_COPY[reason ?? ''] ?? {
    title: 'Authentication required',
    description: 'Unable to verify your administration session.',
    showSignOut: false,
  };

  return (
    <AdminAuthShell
      title={copy.title}
      subtitle="Administration access could not be completed."
    >
      <div className="space-y-4">
        <StatePanel
          variant="error"
          title={copy.title}
          description={copy.description}
        />

        <div className="flex flex-col gap-2">
          {copy.showSignOut ? (
            <form action={signOutAdminAction}>
              <Button type="submit" variant="primary" size="lg" fullWidth>
                Sign out and return to login
              </Button>
            </form>
          ) : (
            <ButtonLink href="/admin/login" variant="primary" size="lg" fullWidth>
              Return to sign in
            </ButtonLink>
          )}
        </div>
      </div>
    </AdminAuthShell>
  );
}
