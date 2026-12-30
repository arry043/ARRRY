import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { ReversalButton } from '@/components/admin/earnings/ReversalButton';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatePanel } from '@/components/ui/StatePanel';
import { formatCurrencyAmount } from '@/lib/finance/calculations';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getEarningsOverview } from '@/lib/server/admin-earnings';

export const dynamic = 'force-dynamic';

export default async function AdminPayoutsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const payoutPage = Number(typeof sp.page === 'string' ? sp.page : '1') || 1;
  const data = await getEarningsOverview({ payoutPage, payoutPageSize: 25 });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payouts & Reconciliation"
        description="Track received payouts, fees, withholding, and settlement against confirmed commissions."
        actions={
          <ButtonLink href="/admin/payouts/new" variant="primary" size="md">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Record Payout
          </ButtonLink>
        }
      />

      {data.payouts.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No payouts recorded yet"
          description="Record payouts received from affiliate networks and reconcile them against confirmed transactions."
          action={
            <ButtonLink href="/admin/payouts/new" variant="primary" size="md">
              Record Payout
            </ButtonLink>
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
              <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Programme</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Gross</th>
                  <th className="px-4 py-3">Fees / WH</th>
                  <th className="px-4 py-3">Net ({data.reportingCurrency})</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {data.payouts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">
                      {new Date(p.payoutDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-medium">{p.programName}</td>
                    <td className="px-4 py-3 font-mono text-xs">{p.externalPayoutReference ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {p.currency} {p.grossAmount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {p.currency} {(p.fees + p.withholdingAmount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {formatCurrencyAmount(p.baseCurrencyAmount, data.reportingCurrency)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.status === 'received' ? 'success' : 'neutral'}>{p.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <ReversalButton kind="payout" id={p.id} disabled={p.status === 'reversed'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--color-slate)]">
            <span>
              Page {data.payoutPage} of {data.totalPayoutPages} ({data.totalPayouts} total payouts)
            </span>
            <div className="flex gap-2">
              {data.payoutPage > 1 && (
                <Link href={`/admin/payouts?page=${data.payoutPage - 1}`} className="rounded border border-[var(--color-border)] bg-white px-2.5 py-1 hover:bg-[var(--color-soft-white)]">
                  Previous
                </Link>
              )}
              {data.payoutPage < data.totalPayoutPages && (
                <Link href={`/admin/payouts?page=${data.payoutPage + 1}`} className="rounded border border-[var(--color-border)] bg-white px-2.5 py-1 hover:bg-[var(--color-soft-white)]">
                  Next
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
