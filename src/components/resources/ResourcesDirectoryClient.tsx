'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import {
  EXPERIENCE_LABELS,
  EXPERIENCE_LEVELS,
  PRICING_LABELS,
  PRICING_MODELS,
} from '@/lib/resources/schema';
import type {
  PublicCategoryWithCount,
  PublicResourceSummary,
} from '@/lib/resources/public-queries';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { StatePanel } from '@/components/ui/StatePanel';
import { Pagination } from '@/components/admin/ui/Pagination';
import { AffiliateDisclosure } from './AffiliateDisclosure';
import { ResourceCard } from './ResourceCard';

export function ResourcesDirectoryClient({
  basePath = '/resources',
  featured,
  items,
  total,
  categories,
  activeCategory,
  currentPage,
  affiliateLinksEnabled,
  analyticsEnabled,
}: {
  basePath?: string;
  featured: readonly PublicResourceSummary[];
  items: readonly PublicResourceSummary[];
  total: number;
  categories: readonly PublicCategoryWithCount[];
  activeCategory: PublicCategoryWithCount | null;
  currentPage: number;
  affiliateLinksEnabled: boolean;
  analyticsEnabled: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQ = searchParams.get('q') ?? '';
  const urlPricing = searchParams.get('pricing') ?? 'all';
  const urlExperience = searchParams.get('experience') ?? 'all';
  const urlOpenSource = searchParams.get('opensource') === 'true';
  const urlSort = searchParams.get('sort') ?? 'recommended';
  const urlCategory = searchParams.get('category') ?? 'all';

  const utm = {
    source: searchParams.get('utm_source') ?? undefined,
    medium: searchParams.get('utm_medium') ?? undefined,
    campaign: searchParams.get('utm_campaign') ?? undefined,
    content: searchParams.get('utm_content') ?? undefined,
    term: searchParams.get('utm_term') ?? undefined,
  };

  const [queryInput, setQueryInput] = useState(urlQ);

  useEffect(() => {
    setQueryInput(urlQ);
  }, [urlQ]);

  useEffect(() => {
    const trimmed = queryInput.trim();
    if (trimmed === urlQ) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams.toString());
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
      next.delete('page');
      const qs = next.toString();
      router.push(qs ? `${basePath}?${qs}` : basePath);
    }, 350);
    return () => clearTimeout(timer);
  }, [queryInput, urlQ, searchParams, router, basePath]);

  function updateFilters(updates: Record<string, string | null>, resetPage = true) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'all' || v === 'false') next.delete(k);
      else next.set(k, v);
    }
    if (resetPage) next.delete('page');
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function clearFilters() {
    setQueryInput('');
    router.push(basePath);
  }

  const hasActiveFilters =
    Boolean(urlQ) ||
    urlPricing !== 'all' ||
    urlExperience !== 'all' ||
    urlOpenSource ||
    (!activeCategory && urlCategory !== 'all');

  const isCompletelyEmpty = total === 0 && !hasActiveFilters && featured.length === 0;

  if (isCompletelyEmpty) {
    return (
      <StatePanel
        variant="empty"
        title="New resources are being prepared"
        description="Check back soon for tools, platforms and recommendations."
      />
    );
  }

  return (
    <div className="space-y-10">
      {affiliateLinksEnabled && <AffiliateDisclosure variant="directory" />}

      {/* Featured Resources (max 3, hidden when none or filtered) */}
      {featured.length > 0 && !hasActiveFilters && (
        <section aria-label="Featured resources" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-heading-sm text-[var(--color-charcoal)]">
              Featured Recommendations
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((res) => (
              <ResourceCard
                key={res.id}
                resource={res}
                analyticsEnabled={analyticsEnabled}
                placement="featured_card"
                utm={utm}
              />
            ))}
          </div>
        </section>
      )}

      {/* Category Pills */}
      {!activeCategory && categories.length > 0 && (
        <nav aria-label="Resource categories" className="flex flex-wrap gap-2">
          <Link
            href="/resources"
            className={`min-h-[36px] rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              urlCategory === 'all'
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-[var(--color-border)] bg-white text-[var(--color-slate)] hover:border-[var(--color-primary)]'
            }`}
          >
            All Categories
          </Link>
          {categories
            .filter((c) => c.resourceCount > 0)
            .map((cat) => (
              <Link
                key={cat.id}
                href={`/resources/category/${cat.slug}`}
                className="min-h-[36px] rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-white px-3.5 py-1.5 text-xs font-medium text-[var(--color-slate)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-charcoal)]"
              >
                {cat.name}{' '}
                <span className="font-mono text-[11px] text-[var(--color-muted)]">
                  ({cat.resourceCount})
                </span>
              </Link>
            ))}
        </nav>
      )}

      {/* Search & Filter Controls */}
      <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <Input
              aria-label="Search resources"
              placeholder="Search tools, platforms, categories..."
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select
            aria-label="Filter by pricing model"
            value={urlPricing}
            onChange={(e) => updateFilters({ pricing: e.target.value })}
            options={[
              { label: 'All pricing models', value: 'all' },
              ...PRICING_MODELS.map((m) => ({ label: PRICING_LABELS[m], value: m })),
            ]}
          />

          <Select
            aria-label="Filter by personal experience"
            value={urlExperience}
            onChange={(e) => updateFilters({ experience: e.target.value })}
            options={[
              { label: 'All experience levels', value: 'all' },
              ...EXPERIENCE_LEVELS.map((ex) => ({
                label: EXPERIENCE_LABELS[ex],
                value: ex,
              })),
            ]}
          />

          <Select
            aria-label="Sort resources"
            value={urlSort}
            onChange={(e) => updateFilters({ sort: e.target.value })}
            options={[
              { label: 'Recommended', value: 'recommended' },
              { label: 'Recently added', value: 'recent' },
              { label: 'Recently updated', value: 'updated' },
              { label: 'Name A–Z', value: 'name' },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Checkbox
            id="filter-opensource"
            label="Open-source license only"
            checked={urlOpenSource}
            onChange={(e) =>
              updateFilters({ opensource: e.target.checked ? 'true' : null })
            }
          />

          <div className="flex items-center gap-3 text-xs text-[var(--color-slate)]">
            <span className="tabular-nums">
              {total} {total === 1 ? 'resource' : 'resources'}
            </span>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                leftIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {items.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No resources match your filters"
          description="Try clearing or adjusting your search query and filters."
          action={
            <Button type="button" variant="outline" size="md" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((res) => (
              <ResourceCard
                key={res.id}
                resource={res}
                analyticsEnabled={analyticsEnabled}
                placement="directory_card"
                utm={utm}
              />
            ))}
          </div>

          {total > 9 && (
            <Pagination
              page={currentPage}
              pageSize={9}
              totalItems={total}
              onPageChange={(nextPage) =>
                updateFilters({ page: String(nextPage) }, false)
              }
            />
          )}
        </>
      )}
    </div>
  );
}
