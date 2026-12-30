'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink, LogOut, X } from 'lucide-react';
import {
  adminNavGroupLabels,
  adminNavigation,
  isAdminNavItemActive,
  type AdminNavGroupId,
} from '@/config/admin-navigation';
import { signOutAdminAction } from '@/lib/server/admin-auth-actions';
import { Logo } from '@/components/shared/Logo';
import { cn } from '@/lib/utils';
import { AdminNavIcon } from './AdminNavIcon';

const GROUP_ORDER: readonly AdminNavGroupId[] = [
  'overview',
  'queries',
  'content',
  'monetization',
  'insights',
  'system',
];

export function AdminMobileDrawer({
  open,
  onClose,
  unreadQueriesCount = 0,
}: {
  open: boolean;
  onClose: () => void;
  unreadQueriesCount?: number;
}) {
  const pathname = usePathname() ?? '/admin';
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[var(--z-modal)] flex lg:hidden">
      <div
        className="fixed inset-0 bg-[var(--color-charcoal-deep)]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation menu"
        className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[var(--color-border)] bg-white shadow-[var(--shadow-modal)]"
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--color-border)] px-4">
          <div className="flex items-center gap-2">
            <Logo variant="full" size="sm" />
            <span className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--color-slate)]">
              Admin
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-slate)] hover:bg-[var(--color-soft-white)] hover:text-[var(--color-charcoal)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile dashboard sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {GROUP_ORDER.map((groupId) => {
            const items = adminNavigation.filter((item) => item.group === groupId);
            return (
              <div key={groupId}>
                <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {adminNavGroupLabels[groupId]}
                </div>
                <ul className="space-y-1">
                  {items.map((item) => {
                    const active = isAdminNavItemActive(pathname, item);
                    return (
                      <li key={item.id}>
                        {item.enabled ? (
                          <Link
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            onClick={onClose}
                            className={cn(
                              'flex min-h-[40px] items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium',
                              active
                                ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                                : 'text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]',
                            )}
                          >
                            <AdminNavIcon name={item.icon} />
                            <span className="flex-1">{item.label}</span>
                            {item.id === 'queries' && unreadQueriesCount > 0 && (
                              <span
                                aria-label={`${unreadQueriesCount} unread queries`}
                                className="rounded-full bg-[var(--color-primary)] px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-white tabular-nums"
                              >
                                {String(unreadQueriesCount).padStart(2, '0')}
                              </span>
                            )}
                          </Link>
                        ) : (
                          <div
                            aria-disabled="true"
                            className="flex min-h-[40px] items-center justify-between gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium text-[var(--color-muted)] opacity-70"
                          >
                            <span className="flex items-center gap-3">
                              <AdminNavIcon name={item.icon} />
                              <span>{item.label}</span>
                            </span>
                            <span className="font-mono text-[10px]">
                              {item.implementationPhase.replace('Phase-', 'P')}
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[var(--color-border)] p-3 space-y-1">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[40px] items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium text-[var(--color-slate)] hover:bg-[var(--color-soft-white)]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>View Website</span>
          </Link>
          <form action={signOutAdminAction}>
            <button
              type="submit"
              className="flex min-h-[40px] w-full items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium text-[var(--color-slate)] hover:bg-[var(--color-danger-bg)] hover:text-[var(--color-danger)]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}
