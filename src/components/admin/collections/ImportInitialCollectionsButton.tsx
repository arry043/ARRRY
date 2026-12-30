'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { importInitialCollectionsAction } from '@/lib/server/admin-collections';

export function ImportInitialCollectionsButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);

  function handleImport() {
    setStatus(null);
    startTransition(async () => {
      try {
        const res = await importInitialCollectionsAction(false);
        setStatus(`Created ${res.createdCount} drafts (${res.membershipCount} items), skipped ${res.skippedExistingCount}.`);
        router.refresh();
      } catch (err) {
        setStatus(err instanceof Error ? err.message : 'Import failed');
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <Button type="button" variant="outline" size="md" isLoading={isPending} onClick={handleImport}>
        Import 6 Collections (Drafts)
      </Button>
      {status && <span className="text-xs text-[var(--color-slate)]">{status}</span>}
    </div>
  );
}
