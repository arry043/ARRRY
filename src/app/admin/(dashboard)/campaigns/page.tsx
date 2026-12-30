import { Megaphone } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { StatePanel } from '@/components/ui/StatePanel';
import { getPublicEnv } from '@/lib/env';
import { requireAdmin } from '@/lib/server/admin-auth';
import { listAdminCampaigns } from '@/lib/server/admin-v2-ops';

export const dynamic = 'force-dynamic';

export default async function AdminCampaignsPage() {
  await requireAdmin();
  const campaigns = await listAdminCampaigns();
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Campaigns"
        description="Manage clean first-party UTM campaigns for LinkedIn, YouTube, Blog, and Newsletter sharing."
      />

      {campaigns.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No saved campaigns yet"
          description="Use the Campaign URL Builder in Analytics or create a persistent campaign to track channel attribution."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
          <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
            <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Shareable URL</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {campaigns.map((c) => {
                const url = `${siteUrl}${c.destination_path}?utm_source=${encodeURIComponent(c.utm_source)}&utm_medium=${encodeURIComponent(c.utm_medium)}&utm_campaign=${encodeURIComponent(c.utm_campaign)}`;
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-2">
                        <Megaphone className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                        <span>{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{c.utm_source} / {c.utm_medium}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--color-slate)] max-w-md truncate">{url}</td>
                    <td className="px-4 py-3">
                      <Badge variant={c.status === 'active' ? 'success' : 'neutral'}>{c.status}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
