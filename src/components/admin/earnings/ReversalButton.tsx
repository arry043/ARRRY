'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { reversePayoutAction, reverseTransactionAction } from '@/lib/server/admin-earnings';

export function ReversalButton({
  kind,
  id,
  disabled,
}: {
  kind: 'transaction' | 'payout';
  id: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleReverse() {
    setError(null);
    startTransition(async () => {
      try {
        if (kind === 'transaction') {
          await reverseTransactionAction(id, 'Owner reversed via admin table');
        } else {
          await reversePayoutAction(id, 'Owner reversed via admin table');
        }
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Reversal failed');
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={disabled || isPending}
        isLoading={isPending}
        onClick={handleReverse}
        className="text-xs text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"
      >
        Reverse
      </Button>
      {error && <span className="text-[11px] text-[var(--color-danger)]">{error}</span>}
    </div>
  );
}
