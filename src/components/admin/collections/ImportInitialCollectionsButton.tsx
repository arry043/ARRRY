'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { importInitialCollectionsAction } from '@/lib/server/admin-collections';

export function ImportInitialCollectionsButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);

  function handleImport(dryRun: boolean) {
    setStatus(null);
    startTransition(async () => {
      try {
        const res = await importInitialCollectionsAction(dryRun);
        const prefix = dryRun ? 'Dry-run:' : 'Applied:';
        setStatus(
          `${prefix} created ${res.createdCount}, repaired ${res.repairedCount}, skipped ${res.skippedExistingCount}, memberships ${res.membershipCount}, missing refs ${res.missingResourceSlugs.length}, errors ${res.errors.length}.`,
        );
        if (!dryRun) router.refresh();
      } catch (err) {
        setStatus(err instanceof Error ? err.message : 'Import failed');
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="md" isLoading={isPending} onClick={() => handleImport(true)}>
          Dry-Run 6 Collections
        </Button>
        <Button type="button" variant="outline" size="md" isLoading={isPending} onClick={() => handleImport(false)}>
          Import 6 Collections (Drafts)
        </Button>
      </div>
      {status && <span className="text-xs text-[var(--color-slate)]">{status}</span>}
    </div>
  );
}
