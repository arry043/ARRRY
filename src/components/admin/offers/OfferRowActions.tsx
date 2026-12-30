'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import {
  duplicateOfferAction,
  setOfferStatusAction,
} from '@/lib/server/admin-offers';

export function OfferRowActions({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="inline-flex flex-wrap items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await duplicateOfferAction(id);
            router.refresh();
          })
        }
      >
        Duplicate
      </Button>
      {status === 'active' ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setOfferStatusAction(id, 'paused');
              router.refresh();
            })
          }
        >
          Pause
        </Button>
      ) : status === 'paused' || status === 'draft' ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setOfferStatusAction(id, 'active');
              router.refresh();
            })
          }
        >
          Activate
        </Button>
      ) : null}
      {status !== 'expired' && status !== 'archived' && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setOfferStatusAction(id, 'expired');
              router.refresh();
            })
          }
        >
          Expire
        </Button>
      )}
      {status !== 'archived' && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setOfferStatusAction(id, 'archived');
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
