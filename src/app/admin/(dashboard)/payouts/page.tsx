import { Plus } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatePanel } from '@/components/ui/StatePanel';
import { formatCurrencyAmount } from '@/lib/finance/calculations';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getEarningsOverview } from '@/lib/server/admin-earnings';

export const dynamic = 'force-dynamic';

export default async function AdminPayoutsPage() {
  await requireAdmin();
  const data = await getEarningsOverview();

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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
