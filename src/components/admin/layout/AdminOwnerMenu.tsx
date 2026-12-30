'use client';

import Link from 'next/link';
import { CheckCircle2, ExternalLink, LogOut } from 'lucide-react';
import { signOutAdminAction } from '@/lib/server/admin-auth-actions';
import { Badge } from '@/components/ui/Badge';
import { DropdownMenu } from '@/components/admin/ui/DropdownMenu';

export function AdminOwnerMenu({
  email,
  initials,
}: {
  email: string | null;
  initials: string;
}) {
  return (
    <DropdownMenu
      align="right"
      trigger={(props) => (
        <button
          type="button"
          {...props}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-white pl-1.5 pr-3 text-xs font-medium text-[var(--color-charcoal)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-soft-white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] font-mono text-[11px] font-semibold text-white"
          >
            {initials}
          </span>
          <span className="hidden sm:inline">Owner</span>
          <span className="sr-only sm:hidden">Owner account menu</span>
        </button>
      )}
    >
      {(close) => (
        <div className="space-y-1">
          <div className="border-b border-[var(--color-border)] px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--color-charcoal)]">
                ARRRY Owner
              </span>
              <Badge variant="success" className="gap-1 px-2 py-0 text-[10px]">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Owner authorized
              </Badge>
            </div>
            {email && (
              <p className="mt-1 truncate font-mono text-[11px] text-[var(--color-muted)]">
                {email}
              </p>
            )}
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            onClick={close}
            className="flex items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[var(--color-slate)]" aria-hidden="true" />
            <span>View Website</span>
          </Link>

          <form action={signOutAdminAction}>
            <button
              type="submit"
              role="menuitem"
              className="flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-left text-xs font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      )}
    </DropdownMenu>
  );
}
