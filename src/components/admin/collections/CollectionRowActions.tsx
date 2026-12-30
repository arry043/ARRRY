'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import {
  duplicateCollectionAction,
  setCollectionStatusAction,
} from '@/lib/server/admin-collections';

export function CollectionRowActions({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="inline-flex items-center gap-1.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await duplicateCollectionAction(id);
            router.refresh();
          })
        }
      >
        Duplicate
      </Button>
      {status !== 'archived' && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setCollectionStatusAction(id, 'archived');
              router.refresh();
            })
          }
          className="text-[var(--color-danger)]"
        >
          Archive
        </Button>
      )}
    </div>
  );
}
