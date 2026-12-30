'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { setCampaignStatusAction } from '@/lib/server/admin-v2-ops';

export function CampaignRowActions({
  id,
  status,
  shareUrl,
}: {
  id: string;
  status: string;
  shareUrl: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);

  async function copyUrl() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <Button type="button" variant="outline" size="sm" onClick={copyUrl}>
        {copied ? 'Copied' : 'Copy URL'}
      </Button>
      {status === 'active' ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setCampaignStatusAction(id, 'paused');
              router.refresh();
            })
          }
        >
          Pause
        </Button>
      ) : status === 'paused' ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setCampaignStatusAction(id, 'active');
              router.refresh();
            })
          }
        >
          Resume
        </Button>
      ) : null}
      {status !== 'archived' && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setCampaignStatusAction(id, 'archived');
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
