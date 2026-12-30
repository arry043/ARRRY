'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import {
  importInitialCatalogDraftsAction,
  syncInitialDraftCatalogAction,
  type CatalogImportSummary,
} from '@/lib/server/admin-collections';

export function CatalogImportCard() {
  const [isPending, startTransition] = useTransition();
  const [summary, setSummary] = useState<CatalogImportSummary | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function run(dryRun: boolean) {
    setError(null);
    setSyncMessage(null);
    startTransition(async () => {
      try {
        const res = await importInitialCatalogDraftsAction(dryRun);
        setSummary(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Import failed.');
      }
    });
  }

  function runSyncDrafts() {
    setError(null);
    setSyncMessage(null);
    startTransition(async () => {
      try {
        const res = await syncInitialDraftCatalogAction();
        setSyncMessage(`Synced ${res.updatedCount} draft records with enriched editorial copy, FAQs, and logo paths (${res.errors.length} errors).`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Draft sync failed.');
      }
    });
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

      {syncMessage && (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 text-sm text-[var(--color-charcoal)]">
          {syncMessage}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" isLoading={isPending} onClick={() => run(true)}>
          Run Dry-Run Preview
        </Button>
        <Button type="button" variant="primary" isLoading={isPending} onClick={() => run(false)}>
          Import 15 Drafts
        </Button>
        <Button type="button" variant="outline" isLoading={isPending} onClick={runSyncDrafts}>
          Sync Enriched Copy &amp; Logos to Drafts
        </Button>
      </div>
    </div>
  );
}
