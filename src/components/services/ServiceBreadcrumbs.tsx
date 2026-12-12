import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ServiceBreadcrumbsProps {
  currentTitle: string;
  surface?: 'light' | 'dark';
}

export function ServiceBreadcrumbs({
  currentTitle,
  surface = 'light',
}: ServiceBreadcrumbsProps) {
  const isDark = surface === 'dark';

  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
        <li>
          <Link
            href="/"
            className={cn(
              'rounded-[var(--radius-xs)] px-1 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2',
              isDark
                ? 'text-[var(--color-muted-on-dark)] hover:text-white focus-visible:ring-[var(--color-primary-on-dark)]'
                : 'text-[var(--color-slate)] hover:text-[var(--color-primary)] focus-visible:ring-[var(--color-primary)]',
            )}
          >
            Home
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight
            className={cn(
              'h-3.5 w-3.5',
              isDark ? 'text-[var(--color-muted)]' : 'text-[var(--color-muted)]',
            )}
          />
        </li>
        <li>
          <Link
            href="/services"
            className={cn(
              'rounded-[var(--radius-xs)] px-1 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2',
              isDark
                ? 'text-[var(--color-muted-on-dark)] hover:text-white focus-visible:ring-[var(--color-primary-on-dark)]'
                : 'text-[var(--color-slate)] hover:text-[var(--color-primary)] focus-visible:ring-[var(--color-primary)]',
            )}
          >
            Services
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
        </li>
        <li
          aria-current="page"
          className={cn(
            'px-1 py-0.5',
            isDark
              ? 'text-[var(--color-primary-on-dark)]'
              : 'text-[var(--color-primary)]',
          )}
        >
          {currentTitle}
        </li>
      </ol>
    </nav>
  );
}
