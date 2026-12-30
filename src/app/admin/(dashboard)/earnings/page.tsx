import Link from 'next/link';
import { Download, Plus, Upload } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatePanel } from '@/components/ui/StatePanel';
import { formatCurrencyAmount } from '@/lib/finance/calculations';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getEarningsOverview } from '@/lib/server/admin-earnings';

export const dynamic = 'force-dynamic';

export default async function AdminEarningsPage() {
  await requireAdmin();
  const data = await getEarningsOverview();
  const cur = data.reportingCurrency;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Earnings & Commissions"
        description="Owner-verified affiliate commissions, multi-currency conversions, and settlement balances."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/admin/earnings/export"
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export CSV
            </a>
            <ButtonLink href="/admin/earnings/import" variant="outline" size="md">
              <Upload className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Import CSV
            </ButtonLink>
            <ButtonLink href="/admin/earnings/new" variant="primary" size="md">
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Record Earning
            </ButtonLink>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate)]">Pending Commissions</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-charcoal)]">
            {formatCurrencyAmount(data.pendingBase, cur)}
          </p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate)]">Confirmed &amp; Settled</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-primary)]">
            {formatCurrencyAmount(data.confirmedBase, cur)}
          </p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate)]">Outstanding Balance</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-charcoal)]">
            {formatCurrencyAmount(data.outstandingConfirmedBase, cur)}
          </p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate)]">Net Payouts Received</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--color-charcoal)]">
            {formatCurrencyAmount(data.netReceivedBase, cur)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate)]">Current Month</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{formatCurrencyAmount(data.currentMonthBase, cur)}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate)]">Year to Date (YTD)</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{formatCurrencyAmount(data.ytdBase, cur)}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate)]">Reversed</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--color-danger)]">
            {formatCurrencyAmount(data.reversedBase, cur)}
          </p>
        </div>
      </div>

      {data.transactions.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No verified affiliate transactions yet"
          description="Only owner-entered, CSV-imported, or verified provider transactions appear here. Views and clicks never generate synthetic earnings."
          action={
            <Link href="/admin/earnings/new" className="text-sm font-medium text-[var(--color-primary)] hover:underline">
              Record first transaction
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
          <table className="min-w-full divide-y divide-[var(--color-border)] text-sm">
            <thead className="bg-[var(--color-soft-white)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Programme</th>
                <th className="px-4 py-3">Original</th>
                <th className="px-4 py-3">Base ({cur})</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {data.transactions.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">
                    {new Date(t.transactionDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--color-charcoal)]">{t.programName}</td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {t.currency} {t.commissionAmount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">
                    {formatCurrencyAmount(t.baseCurrencyAmount, t.baseCurrency)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={t.status === 'confirmed' || t.status === 'settled' ? 'success' : 'neutral'}>
                      {t.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-slate)]">{t.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
