'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, Edit2, Pause, Play, Plus, Search } from 'lucide-react';
import { AFFILIATE_PROGRAM_STATUSES } from '@/lib/affiliates/schema';
import {
  toggleAffiliateProgramPauseAction,
  type AdminAffiliateListItem,
  type AdminAffiliateListResult,
} from '@/lib/server/admin-affiliates';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { DataTable, type DataTableColumn } from '@/components/admin/ui/DataTable';
import { Pagination } from '@/components/admin/ui/Pagination';
import { useToast } from '@/components/admin/ui/Toast';

export function AffiliatesListClient({
  data,
  currentPage,
  pageSize,
}: {
  data: AdminAffiliateListResult;
  currentPage: number;
  pageSize: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [searchInput, setSearchInput] = useState(searchParams.get('q') ?? '');

  function updateParams(updates: Record<string, string | null>, resetPage = true) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'all') next.delete(k);
      else next.set(k, v);
    }
    if (resetPage) next.delete('page');
    const qs = next.toString();
    router.push(qs ? `/admin/affiliates?${qs}` : '/admin/affiliates');
  }

  function handlePauseToggle(item: AdminAffiliateListItem) {
    const nextStatus = item.status === 'paused' ? 'active' : 'paused';
    startTransition(async () => {
      const res = await toggleAffiliateProgramPauseAction(item.id, nextStatus);
      pushToast({ variant: res.ok ? 'success' : 'error', title: res.message });
      if (res.ok) router.refresh();
    });
  }

  const columns: readonly DataTableColumn<AdminAffiliateListItem>[] = [
    {
      key: 'name',
      header: 'Programme',
      render: (row) => (
        <div>
          <Link
            href={`/admin/affiliates/${row.id}/edit`}
            className="font-medium text-[var(--color-charcoal)] hover:text-[var(--color-primary)]"
          >
            {row.name}
          </Link>
          <div className="text-xs text-[var(--color-muted)]">
            {row.merchant_name} {row.network ? `· ${row.network}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'active'
              ? 'success'
              : row.status === 'paused' || row.status === 'pending_approval'
                ? 'warning'
                : row.status === 'rejected' || row.status === 'expired'
                  ? 'danger'
                  : 'neutral'
          }
          dot
        >
          {row.status.replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      key: 'commission',
      header: 'Commission',
      render: (row) => (
        <div className="space-y-0.5 text-xs">
          <Badge variant={row.commission_enabled ? 'primary' : 'neutral'}>
            {row.commission_enabled ? 'Confirmed & Enabled' : 'Unconfirmed'}
          </Badge>
          <div className="font-mono text-[11px] text-[var(--color-muted)]">
            {row.commission_type}
            {row.commission_rate !== null ? ` (${row.commission_rate}%)` : ''}
            {row.fixed_commission_amount !== null
              ? ` (${row.commission_currency} ${row.fixed_commission_amount})`
              : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'resources',
      header: 'Resources',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums">{row.linkedResourceCount}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <ButtonLink
            href={`/admin/affiliates/${row.id}/edit`}
            variant="outline"
            size="sm"
            aria-label={`Edit ${row.name}`}
          >
            <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ButtonLink>
          {(row.status === 'active' || (row.status === 'paused' && row.approval_confirmed)) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() => handlePauseToggle(row)}
              aria-label={row.status === 'paused' ? `Resume ${row.name}` : `Pause ${row.name}`}
            >
              {row.status === 'paused' ? (
                <Play className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-[var(--color-warning)]" aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {!data.affiliateLinksEnabled && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[var(--radius-lg)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4 text-sm text-[var(--color-warning)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Affiliate linking is currently disabled.</p>
            <p className="text-xs">
              Public recommendations will use eligible official destinations until AFFILIATE_LINKS_ENABLED=true and disclosure gates are satisfied.
            </p>
          </div>
        </div>
      )}

      {/* Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs text-[var(--color-slate)]">
          <span>Total: <strong className="font-mono">{data.summary.total}</strong></span>
          <span>· Active: <strong className="font-mono text-[var(--color-primary)]">{data.summary.active}</strong></span>
          <span>· Pending/Approved: <strong className="font-mono">{data.summary.pending}</strong></span>
          <span>· Paused: <strong className="font-mono">{data.summary.paused}</strong></span>
          <span>· Expiring (30d): <strong className="font-mono">{data.summary.expiring}</strong></span>
        </div>

        <ButtonLink
          href="/admin/affiliates/new"
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          Add affiliate programme
        </ButtonLink>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ q: searchInput.trim() || null });
          }}
        >
          <Input
            aria-label="Search affiliate programmes"
            placeholder="Search name, merchant, network..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Button type="submit" variant="outline" size="md" aria-label="Search">
            <Search className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <Select
          aria-label="Filter by programme status"
          value={searchParams.get('status') ?? 'all'}
          onChange={(e) => updateParams({ status: e.target.value })}
          options={[
            { label: 'All statuses', value: 'all' },
            ...AFFILIATE_PROGRAM_STATUSES.map((s) => ({
              label: s.replace(/_/g, ' '),
              value: s,
            })),
          ]}
        />

        <Select
          aria-label="Filter by commission enabled"
          value={searchParams.get('commission') ?? 'all'}
          onChange={(e) => updateParams({ commission: e.target.value })}
          options={[
            { label: 'All commission states', value: 'all' },
            { label: 'Commission enabled', value: 'true' },
            { label: 'Commission disabled', value: 'false' },
          ]}
        />

        <Select
          aria-label="Filter expiring programmes"
          value={searchParams.get('expiring') ?? 'all'}
          onChange={(e) => updateParams({ expiring: e.target.value })}
          options={[
            { label: 'Any expiry', value: 'all' },
            { label: 'Expiring within 30 days', value: 'true' },
          ]}
        />
      </div>

      <DataTable
        columns={columns}
        rows={data.items}
        getRowKey={(p) => p.id}
        caption="Affiliate programmes"
        emptyTitle="No affiliate programmes yet"
        emptyDescription="Add an affiliate programme to track approval, commission eligibility, and destination rules."
      />

      <Pagination
        page={currentPage}
        pageSize={pageSize}
        totalItems={data.total}
        onPageChange={(nextPage) => updateParams({ page: String(nextPage) }, false)}
      />
    </div>
  );
}
