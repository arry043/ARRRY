import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/layout/AdminShell';
import { requireAdmin } from '@/lib/server/admin-auth';
import { deriveOwnerInitials } from '@/lib/server/admin-dashboard';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, supabase } = await requireAdmin();

  let unreadQueriesCount = 0;
  try {
    const { data } = await supabase.rpc('get_contact_unread_count');
    if (typeof data === 'number' && Number.isFinite(data)) {
      unreadQueriesCount = data;
    }
  } catch {
    unreadQueriesCount = 0;
  }

  return (
    <AdminShell
      ownerEmail={user.email ?? null}
      ownerInitials={deriveOwnerInitials(user.email)}
      unreadQueriesCount={unreadQueriesCount}
    >
      {children}
    </AdminShell>
  );
}
