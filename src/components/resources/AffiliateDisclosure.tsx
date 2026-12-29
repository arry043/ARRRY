import Link from 'next/link';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export type DisclosureVariant =
  | 'directory'
  | 'card'
  | 'detail'
  | 'inline';

export function AffiliateDisclosure({
  variant = 'directory',
  className,
}: {
  variant?: DisclosureVariant;
  className?: string;
}) {
  if (variant === 'card') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-muted)]',
          className,
        )}
      >
        <span>Affiliate link</span>
        <span aria-hidden="true">·</span>
        <Link
          href="/disclosure"
          className="underline underline-offset-2 hover:text-[var(--color-primary)]"
        >
          Disclosure
        </Link>
      </span>
    );
  }

  if (variant === 'inline') {
    return (
      <p className={cn('text-xs text-[var(--color-muted)]', className)}>
        Affiliate link — ARRRY may earn a commission from qualifying purchases.{' '}
        <Link
          href="/disclosure"
          className="font-medium text-[var(--color-primary)] underline underline-offset-2"
        >
          Learn more
        </Link>
        .
      </p>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-4 py-2.5 text-xs text-[var(--color-slate)]',
        className,
      )}
    >
      <span className="flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
        <span>
          {variant === 'detail'
            ? 'This page includes an affiliate link. ARRRY may earn a commission if you sign up or purchase through it.'
            : 'Some recommendations may contain affiliate links. ARRRY may earn a commission from qualifying purchases.'}
        </span>
      </span>
      <Link
        href="/disclosure"
        className="font-medium text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)]"
      >
        Learn more
      </Link>
    </div>
  );
}
