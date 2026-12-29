'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Archive,
  Copy,
  Edit2,
  Eye,
  Globe,
  Plus,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import {
  EXPERIENCE_LABELS,
  EXPERIENCE_LEVELS,
  PRICING_LABELS,
  PRICING_MODELS,
} from '@/lib/resources/schema';
import {
  duplicateResourceAction,
  transitionResourceStatusAction,
  type AdminResourceListItem,
  type AdminResourceListResult,
} from '@/lib/server/admin-resources';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { DataTable, type DataTableColumn } from '@/components/admin/ui/DataTable';
import { ConfirmationDialog } from '@/components/admin/ui/Dialog';
import { Pagination } from '@/components/admin/ui/Pagination';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { useToast } from '@/components/admin/ui/Toast';

export function ResourceListClient({
  data,
  categories,
  currentPage,
  pageSize,
}: {
  data: AdminResourceListResult;
  categories: readonly { id: string; name: string }[];
  currentPage: number;
  pageSize: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [searchInput, setSearchInput] = useState(searchParams.get('q') ?? '');
  const [confirmAction, setConfirmAction] = useState<{
    item: AdminResourceListItem;
    action: 'publish' | 'unpublish' | 'archive' | 'restore';
    title: string;
    description: string;
    destructive?: boolean;
  } | null>(null);

  function updateUrlParams(updates: Record<string, string | null>, resetPage = true) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'all') next.delete(k);
      else next.set(k, v);
    }
    if (resetPage) next.delete('page');
    const qs = next.toString();
    router.push(qs ? `/admin/resources?${qs}` : '/admin/resources');
  }

  function runTransition(
    id: string,
    action: 'publish' | 'unpublish' | 'archive' | 'restore' | 'feature' | 'unfeature',
  ) {
    startTransition(async () => {
      const res = await transitionResourceStatusAction(id, action);
      pushToast({ variant: res.ok ? 'success' : 'error', title: res.message });
      setConfirmAction(null);
      if (res.ok) router.refresh();
    });
  }

  function handleDuplicate(id: string) {
    startTransition(async () => {
      const res = await duplicateResourceAction(id);
      pushToast({ variant: res.ok ? 'success' : 'error', title: res.message });
      if (res.ok && res.id) {
        router.push(`/admin/resources/${res.id}/edit`);
      }
    });
  }

  const columns: readonly DataTableColumn<AdminResourceListItem>[] = [
    {
      key: 'resource',
      header: 'Resource',
      render: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          {row.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.logoUrl}
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border)] object-cover"
            />
          ) : (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-soft-white)] font-mono text-xs font-semibold text-[var(--color-primary)]">
              {row.title.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/admin/resources/${row.id}/edit`}
                className="truncate font-medium text-[var(--color-charcoal)] hover:text-[var(--color-primary)]"
              >
                {row.title}
              </Link>
              {row.isFeatured && (
                <Star
                  className="h-3.5 w-3.5 shrink-0 fill-[var(--color-warning)] text-[var(--color-warning)]"
                  aria-label="Featured"
                />
              )}
            </div>
            <div className="truncate font-mono text-xs text-[var(--color-muted)]">
              /{row.slug}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <span className="text-xs text-[var(--color-slate)]">{row.categoryName}</span>,
    },
    {
      key: 'pricing',
      header: 'Pricing',
      render: (row) => (
        <span className="text-xs text-[var(--color-slate)]">
          {PRICING_LABELS[row.pricingModel as keyof typeof PRICING_LABELS] ?? row.pricingModel}
        </span>
      ),
    },
    {
      key: 'experience',
      header: 'Experience',
      render: (row) => (
        <span className="text-xs text-[var(--color-slate)]">
          {EXPERIENCE_LABELS[row.experienceLevel as keyof typeof EXPERIENCE_LABELS] ?? row.experienceLevel}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'affiliate',
      header: 'Affiliate',
      render: (row) => (
        <Badge variant={row.affiliateStatusLabel === 'Eligible' ? 'primary' : 'neutral'}>
          {row.affiliateStatusLabel}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1">
          <ButtonLink
            href={`/admin/resources/${row.id}/edit`}
            variant="outline"
            size="sm"
            aria-label={`Edit ${row.title}`}
          >
            <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink
            href={`/admin/resources/${row.id}/preview`}
            variant="ghost"
            size="sm"
            aria-label={`Preview ${row.title}`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </ButtonLink>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isPending}
            onClick={() => handleDuplicate(row.id)}
            aria-label={`Duplicate ${row.title}`}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isPending}
            onClick={() =>
              runTransition(row.id, row.isFeatured ? 'unfeature' : 'feature')
            }
            aria-label={row.isFeatured ? `Unfeature ${row.title}` : `Feature ${row.title}`}
          >
            <Star
              className={`h-3.5 w-3.5 ${row.isFeatured ? 'fill-[var(--color-warning)] text-[var(--color-warning)]' : ''}`}
              aria-hidden="true"
            />
          </Button>
          {row.status === 'draft' && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() =>
                setConfirmAction({
                  item: row,
                  action: 'publish',
                  title: `Publish "${row.title}"?`,
                  description: 'This resource will become eligible for public visibility.',
                })
              }
              aria-label={`Publish ${row.title}`}
            >
              <Globe className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            </Button>
          )}
          {(row.status === 'published' || row.status === 'scheduled') && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() =>
                setConfirmAction({
                  item: row,
                  action: 'unpublish',
                  title: `Unpublish "${row.title}"?`,
                  description: 'This resource will return to draft and be removed from public pages.',
                })
              }
              aria-label={`Unpublish ${row.title}`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
          {row.status !== 'archived' ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() =>
                setConfirmAction({
                  item: row,
                  action: 'archive',
                  title: `Archive "${row.title}"?`,
                  description: 'Archiving removes public visibility while preserving analytics history.',
                  destructive: true,
                })
              }
              aria-label={`Archive ${row.title}`}
            >
              <Archive className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() =>
                setConfirmAction({
                  item: row,
                  action: 'restore',
                  title: `Restore "${row.title}" to draft?`,
                  description: 'The resource will be restored as an unpublished draft.',
                })
              }
              aria-label={`Restore ${row.title}`}
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            ['all', `All (${data.counts.all})`],
            ['published', `Published (${data.counts.published})`],
            ['draft', `Drafts (${data.counts.draft})`],
            ['scheduled', `Scheduled (${data.counts.scheduled})`],
            ['archived', `Archived (${data.counts.archived})`],
          ].map(([key, label]) => {
            const active = (searchParams.get('status') ?? 'all') === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => updateUrlParams({ status: key })}
                className={`rounded-[var(--radius-pill)] border px-3 py-1 font-medium transition-colors ${
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-slate)] hover:border-[var(--color-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <ButtonLink
          href="/admin/resources/new"
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          Add resource
        </ButtonLink>
      </div>

      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <form
          className="flex gap-2 sm:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            updateUrlParams({ q: searchInput.trim() || null });
          }}
        >
          <Input
            aria-label="Search resources"
            placeholder="Search title, slug, tagline..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Button type="submit" variant="outline" size="md" aria-label="Run search">
            <Search className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <Select
          aria-label="Filter by category"
          value={searchParams.get('category') ?? 'all'}
          onChange={(e) => updateUrlParams({ category: e.target.value })}
          options={[
            { label: 'All categories', value: 'all' },
            ...categories.map((c) => ({ label: c.name, value: c.id })),
          ]}
        />

        <Select
          aria-label="Filter by pricing"
          value={searchParams.get('pricing') ?? 'all'}
          onChange={(e) => updateUrlParams({ pricing: e.target.value })}
          options={[
            { label: 'All pricing', value: 'all' },
            ...PRICING_MODELS.map((p) => ({ label: PRICING_LABELS[p], value: p })),
          ]}
        />

        <Select
          aria-label="Filter by experience"
          value={searchParams.get('experience') ?? 'all'}
          onChange={(e) => updateUrlParams({ experience: e.target.value })}
          options={[
            { label: 'All experience', value: 'all' },
            ...EXPERIENCE_LEVELS.map((ex) => ({ label: EXPERIENCE_LABELS[ex], value: ex })),
          ]}
        />

        <Select
          aria-label="Sort resources"
          value={searchParams.get('sort') ?? 'updated_desc'}
          onChange={(e) => updateUrlParams({ sort: e.target.value })}
          options={[
            { label: 'Recently updated', value: 'updated_desc' },
            { label: 'Recently created', value: 'created_desc' },
            { label: 'Oldest updated', value: 'updated_asc' },
            { label: 'Name A–Z', value: 'title_asc' },
            { label: 'Name Z–A', value: 'title_desc' },
            { label: 'Manual order', value: 'sort_order' },
          ]}
        />
      </div>

      <DataTable
        columns={columns}
        rows={data.items}
        getRowKey={(r) => r.id}
        caption="Resources list"
        emptyTitle="No matching resources"
        emptyDescription="Add a new resource or adjust your filters."
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-[var(--color-slate)]">
          <span>Rows per page:</span>
          <Select
            aria-label="Rows per page"
            value={String(pageSize)}
            onChange={(e) => updateUrlParams({ pageSize: e.target.value })}
            options={[
              { label: '10', value: '10' },
              { label: '25', value: '25' },
              { label: '50', value: '50' },
            ]}
            className="w-20"
          />
        </div>
        <Pagination
          page={currentPage}
          pageSize={pageSize}
          totalItems={data.total}
          onPageChange={(nextPage) =>
            updateUrlParams({ page: String(nextPage) }, false)
          }
        />
      </div>

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() =>
          confirmAction && runTransition(confirmAction.item.id, confirmAction.action)
        }
        loading={isPending}
        title={confirmAction?.title ?? ''}
        description={confirmAction?.description ?? ''}
        destructive={confirmAction?.destructive}
      />
    </div>
  );
}
