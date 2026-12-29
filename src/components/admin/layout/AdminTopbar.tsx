'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, ExternalLink, Menu } from 'lucide-react';
import { AdminOwnerMenu } from './AdminOwnerMenu';

function resolveTitleFromPath(pathname: string | null): string {
  if (!pathname || pathname === '/admin') return 'Overview';
  if (pathname.startsWith('/admin/resources')) return 'Resources';
  if (pathname.startsWith('/admin/categories')) return 'Categories';
  if (pathname.startsWith('/admin/affiliates')) return 'Affiliate Programs';
  if (pathname.startsWith('/admin/analytics')) return 'Analytics';
  return 'Overview';
}

export function AdminTopbar({
  onOpenMobileMenu,
  ownerEmail,
  ownerInitials,
  pageTitle,
}: {
  onOpenMobileMenu: () => void;
  ownerEmail: string | null;
  ownerInitials: string;
  pageTitle?: string;
}) {
  const pathname = usePathname();
  const displayTitle = pageTitle ?? resolveTitleFromPath(pathname);
  return (
    <header className="sticky top-0 z-[var(--z-nav)] flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--color-border)] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open admin navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)] lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <nav aria-label="Admin breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          <Link
            href="/admin"
            className="text-[var(--color-slate)] transition-colors hover:text-[var(--color-primary)]"
          >
            Admin
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
          <span aria-current="page" className="truncate font-medium text-[var(--color-charcoal)]">
            {displayTitle}
          </span>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-slate)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-charcoal)]"
        >
          <span>View Website</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        <AdminOwnerMenu email={ownerEmail} initials={ownerInitials} />
      </div>
    </header>
  );
}
