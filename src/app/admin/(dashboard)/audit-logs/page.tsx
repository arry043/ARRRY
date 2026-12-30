import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { StatePanel } from '@/components/ui/StatePanel';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getAdminSettingsAndLogs } from '@/lib/server/admin-v2-ops';

export const dynamic = 'force-dynamic';

export default async function AdminAuditLogsPage() {
  await requireAdmin();
  const { logs } = await getAdminSettingsAndLogs(100);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Logs"
        description="Append-only record of owner mutations across resources, categories, collections, offers, programmes, earnings, and settings."
      />

      {logs.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No audit events yet"
          description="Administrative mutations will appear here automatically."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
          <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
            <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-4 py-3">Timestamp (UTC)</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Entity ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">
                    {new Date(log.created_at).toISOString().replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="neutral">{log.action}</Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{log.entity_type}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-slate)]">{log.entity_id ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
