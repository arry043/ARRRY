'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import {
  importInitialCatalogDraftsAction,
  syncInitialDraftCatalogAction,
  type CatalogImportSummary,
  type DraftSyncSummary,
} from '@/lib/server/admin-collections';

export function CatalogImportCard() {
  const [isPending, startTransition] = useTransition();
  const [summary, setSummary] = useState<CatalogImportSummary | null>(null);
  const [syncSummary, setSyncSummary] = useState<DraftSyncSummary | null>(null);
  const [selectedConflicts, setSelectedConflicts] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function run(dryRun: boolean) {
    setError(null);
    setSyncSummary(null);
    startTransition(async () => {
      try {
        const res = await importInitialCatalogDraftsAction(dryRun);
        setSummary(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Import failed.');
      }
    });
  }

  function runSync(dryRun: boolean) {
    setError(null);
    setSummary(null);
    startTransition(async () => {
      try {
        const res = await syncInitialDraftCatalogAction(dryRun, dryRun ? [] : selectedConflicts);
        setSyncSummary(res);
        if (!dryRun) setSelectedConflicts([]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Draft sync failed.');
      }
    });
  }

  function toggleConflict(slug: string) {
    setSelectedConflicts((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  return (
    <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5">
      <div>
        <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
          15-Resource Starter Catalog Importer (Draft-First &amp; Idempotent)
        </h2>
        <p className="mt-1 text-sm text-[var(--color-slate)]">
          Imports Supabase, Vercel, Cloudflare, GitHub, Resend, Upstash, Neon, Render, Cloudinary, Docker, Next.js, Tailwind CSS, ChatGPT, Claude, and Figma as drafts with official website, documentation, and repository links. Existing slugs are preserved without overwriting.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-[var(--color-danger)] bg-[var(--color-danger-bg)] p-3 text-sm text-[var(--color-danger)]">
          {error}
        </div>
      )}

      {summary && (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 text-sm space-y-1">
          <p className="font-semibold text-[var(--color-charcoal)]">
            {summary.dryRun ? 'Dry-Run Summary' : 'Draft Import Completed'}
          </p>
          <p className="text-xs text-[var(--color-slate)]">
            Candidates: {summary.totalCandidates} · {summary.dryRun ? 'Would create' : 'Created'}: {summary.createdCount} · Skipped existing: {summary.skippedExistingCount} · Errors: {summary.errors.length}
          </p>
        </div>
      )}

      {syncSummary && (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 text-sm space-y-2">
          <p className="font-semibold text-[var(--color-charcoal)]">
            {syncSummary.dryRun ? 'Draft Sync Preview' : 'Draft Sync Completed'}
          </p>
          <p className="text-xs text-[var(--color-slate)]">
            Evaluated: {syncSummary.totalDraftsEvaluated} · {syncSummary.dryRun ? 'Would update' : 'Updated'}: {syncSummary.updatedCount} · Unchanged: {syncSummary.unchangedCount} · Owner-edit conflicts skipped: {syncSummary.conflictSkippedCount} · Missing logos: {syncSummary.missingLogos.length} · Errors: {syncSummary.errors.length}
          </p>
          {syncSummary.items.some((i) => i.action !== 'unchanged') && (
            <ul className="space-y-1.5 pt-2 text-xs">
              {syncSummary.items
                .filter((i) => i.action !== 'unchanged')
                .map((item) => (
                  <li key={item.slug} className="flex items-start justify-between gap-2 rounded border border-[var(--color-border)] bg-white p-2">
                    <div>
                      <span className="font-medium text-[var(--color-charcoal)]">{item.title}</span>{' '}
                      <span className="font-mono text-[11px] text-[var(--color-muted)]">({item.action})</span>
                      <div className="text-[11px] text-[var(--color-slate)]">
                        Fields: {item.changedFields.join(', ')}
                      </div>
                      {item.logoWarning && (
                        <div className="text-[11px] text-[var(--color-warning)]">{item.logoWarning}</div>
                      )}
                    </div>
                    {syncSummary.dryRun && item.hasOwnerEditConflict && (
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-charcoal)]">
                        <input
                          type="checkbox"
                          checked={selectedConflicts.includes(item.slug)}
                          onChange={() => toggleConflict(item.slug)}
                        />
                        Overwrite conflict
                      </label>
                    )}
                  </li>
                ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" isLoading={isPending} onClick={() => run(true)}>
          Run Dry-Run Preview
        </Button>
        <Button type="button" variant="primary" isLoading={isPending} onClick={() => run(false)}>
          Import 15 Drafts
        </Button>
        <Button type="button" variant="outline" isLoading={isPending} onClick={() => runSync(true)}>
          Preview Draft Sync
        </Button>
        <Button type="button" variant="outline" isLoading={isPending} onClick={() => runSync(false)}>
          Apply Sync to Drafts
        </Button>
      </div>
    </div>
  );
}
