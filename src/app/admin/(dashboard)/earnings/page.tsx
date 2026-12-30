import Link from 'next/link';
import { Download, Plus, Upload } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/layout/AdminPageHeader';
import { ReversalButton } from '@/components/admin/earnings/ReversalButton';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatePanel } from '@/components/ui/StatePanel';
import { formatCurrencyAmount } from '@/lib/finance/calculations';
import { requireAdmin } from '@/lib/server/admin-auth';
import { getEarningsOverview } from '@/lib/server/admin-earnings';

export const dynamic = 'force-dynamic';

export default async function AdminEarningsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Number(typeof sp.page === 'string' ? sp.page : '1') || 1;
  const status = typeof sp.status === 'string' ? sp.status : 'all';
  const programId = typeof sp.programId === 'string' ? sp.programId : 'all';
  const currency = typeof sp.currency === 'string' ? sp.currency : 'all';

  const data = await getEarningsOverview({ page, pageSize: 25, status, programId, currency });
  const cur = data.reportingCurrency;

  const exportParams = new URLSearchParams();
  if (status !== 'all') exportParams.set('status', status);
  if (programId !== 'all') exportParams.set('programId', programId);
  if (currency !== 'all') exportParams.set('currency', currency);
  const exportHref = `/api/admin/earnings/export${exportParams.toString() ? `?${exportParams.toString()}` : ''}`;

  const pageHref = (targetPage: number) => {
    const p = new URLSearchParams(exportParams);
    p.set('page', String(targetPage));
    return `/admin/earnings?${p.toString()}`;
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Earnings & Commissions"
        description="Owner-verified affiliate commissions, multi-currency conversions, and settlement balances."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={exportHref}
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

      {data.byCurrency.length > 0 && (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Original Currency Breakdown
          </p>
          <div className="flex flex-wrap gap-4 text-xs">
            {data.byCurrency.map((c) => (
              <span key={c.currency} className="rounded bg-[var(--color-soft-white)] px-2.5 py-1 font-mono">
                {c.currency}: {c.originalTotal.toFixed(2)} ({c.count} txns)
              </span>
            ))}
          </div>
        </div>
      )}

      <form method="get" className="flex flex-wrap items-end gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4">
        <div>
          <label htmlFor="filter-status" className="block text-xs font-medium text-[var(--color-slate)]">Status</label>
          <select id="filter-status" name="status" defaultValue={status} className="mt-1 h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-sm">
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="partially_settled">Partially Settled</option>
            <option value="settled">Settled</option>
            <option value="reversed">Reversed</option>
          </select>
        </div>
        <div>
          <label htmlFor="filter-program" className="block text-xs font-medium text-[var(--color-slate)]">Programme</label>
          <select id="filter-program" name="programId" defaultValue={programId} className="mt-1 h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-sm">
            <option value="all">All Programmes</option>
            {data.programs.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-currency" className="block text-xs font-medium text-[var(--color-slate)]">Currency</label>
          <select id="filter-currency" name="currency" defaultValue={currency} className="mt-1 h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-2.5 text-sm">
            <option value="all">All Currencies</option>
            {data.byCurrency.map((c) => (
              <option key={c.currency} value={c.currency}>{c.currency}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="h-9 rounded-[var(--radius-md)] bg-[var(--color-charcoal)] px-3 text-sm font-medium text-white hover:opacity-90">
          Apply Filters
        </button>
      </form>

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
        <div className="space-y-3">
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
                  <th className="px-4 py-3">Actions</th>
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
                    <td className="px-4 py-3">
                      <ReversalButton kind="transaction" id={t.id} disabled={t.status === 'reversed'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--color-slate)]">
            <span>
              Page {data.page} of {data.totalTransactionPages} ({data.totalTransactions} total transactions)
            </span>
            <div className="flex gap-2">
              {data.page > 1 && (
                <Link href={pageHref(data.page - 1)} className="rounded border border-[var(--color-border)] bg-white px-2.5 py-1 hover:bg-[var(--color-soft-white)]">
                  Previous
                </Link>
              )}
              {data.page < data.totalTransactionPages && (
                <Link href={pageHref(data.page + 1)} className="rounded border border-[var(--color-border)] bg-white px-2.5 py-1 hover:bg-[var(--color-soft-white)]">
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
