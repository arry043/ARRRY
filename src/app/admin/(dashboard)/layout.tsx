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
  const { user } = await requireAdmin();

  return (
    <AdminShell
      ownerEmail={user.email ?? null}
      ownerInitials={deriveOwnerInitials(user.email)}
    >
      {children}
    </AdminShell>
  );
}
