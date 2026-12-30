import { revalidatePath } from 'next/cache';
import { HeartPulse } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { StatePanel } from '@/components/ui/StatePanel';
import { requireAdmin } from '@/lib/server/admin-auth';
import {
  checkSingleLinkHealthAction,
  listLinkHealthData,
} from '@/lib/server/admin-v2-ops';

export const dynamic = 'force-dynamic';

export default async function AdminLinkHealthPage() {
  await requireAdmin();
  const links = await listLinkHealthData();

  async function runCheck(formData: FormData) {
    'use server';
    const linkId = String(formData.get('linkId') ?? '');
    if (linkId) {
      await checkSingleLinkHealthAction(linkId);
      revalidatePath('/admin/link-health');
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Link Health"
        description="SSRF-safe manual health checks for official website, documentation, and GitHub destinations (affiliate tracking links excluded)."
      />

      {links.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No monitored links yet"
          description="Official website, documentation, and repository links will appear here once resources are added."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
          <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
            <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Last Result</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {links.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-medium">{l.resourceTitle}</td>
                  <td className="px-4 py-3 font-mono text-xs">{l.linkType}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-slate)] max-w-xs truncate">{l.url}</td>
                  <td className="px-4 py-3">
                    {l.latestCheck ? (
                      <Badge variant={l.latestCheck.result === 'healthy' ? 'success' : 'neutral'}>
                        <HeartPulse className="mr-1 h-3 w-3" aria-hidden="true" />
                        {l.latestCheck.result}
                        {l.latestCheck.http_status ? ` (${l.latestCheck.http_status})` : ''}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">unverified</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={runCheck}>
                      <input type="hidden" name="linkId" value={l.id} />
                      <Button type="submit" variant="outline" size="sm">
                        Check again
                      </Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
