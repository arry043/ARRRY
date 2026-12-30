'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  adminNavGroupLabels,
  adminNavigation,
  isAdminNavItemActive,
  type AdminNavGroupId,
} from '@/config/admin-navigation';
import { signOutAdminAction } from '@/lib/server/admin-auth-actions';
import { Logo } from '@/components/shared/Logo';
import { Tooltip } from '@/components/ui/Tooltip';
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

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  unreadQueriesCount = 0,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  unreadQueriesCount?: number;
}) {
  const pathname = usePathname() ?? '/admin';

  return (
    <aside
      aria-label="Admin sidebar navigation"
      className={cn(
        'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[var(--color-border)] bg-white transition-[width] duration-[180ms] ease-[var(--ease-standard)]',
        collapsed ? 'w-[72px]' : 'w-[248px]',
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[var(--color-border)] px-3.5">
        <Link
          href="/admin"
          className="flex items-center gap-2 rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          aria-label="ARRRY Admin Home"
        >
          <Logo variant={collapsed ? 'mark' : 'full'} size="sm" priority />
          {!collapsed && (
            <span className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--color-slate)]">
              Admin
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-slate)] transition-colors hover:bg-[var(--color-soft-white)] hover:text-[var(--color-charcoal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Navigation Groups */}
      <nav aria-label="Dashboard sections" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {GROUP_ORDER.map((groupId) => {
          const items = adminNavigation.filter((item) => item.group === groupId);
          return (
            <div key={groupId}>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {adminNavGroupLabels[groupId]}
                </div>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = isAdminNavItemActive(pathname, item);
                  const content = (
                    <span
                      className={cn(
                        'flex h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium transition-colors duration-150',
                        collapsed && 'justify-center px-0',
                        active
                          ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                          : item.enabled
                            ? 'text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]'
                            : 'cursor-not-allowed text-[var(--color-muted)] opacity-70',
                      )}
                    >
                      <AdminNavIcon name={item.icon} />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.id === 'queries' && unreadQueriesCount > 0 && (
                            <span
                              aria-label={`${unreadQueriesCount} unread queries`}
                              className="rounded-full bg-[var(--color-primary)] px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-white tabular-nums"
                            >
                              {String(unreadQueriesCount).padStart(2, '0')}
                            </span>
                          )}
                          {!item.enabled && (
                            <span className="font-mono text-[10px] text-[var(--color-muted)]">
                              {item.implementationPhase.replace('Phase-', 'P')}
                            </span>
                          )}
                        </>
                      )}
                    </span>
                  );

                  return (
                    <li key={item.id}>
                      {item.enabled ? (
                        collapsed ? (
                          <Tooltip content={item.label} side="top">
                            <Link
                              href={item.href}
                              aria-current={active ? 'page' : undefined}
                              aria-label={item.label}
                              className="block rounded-[var(--radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                            >
                              {content}
                            </Link>
                          </Tooltip>
                        ) : (
                          <Link
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className="block rounded-[var(--radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                          >
                            {content}
                          </Link>
                        )
                      ) : (
                        <Tooltip
                          content={`${item.label} (${item.implementationPhase})`}
                          side="top"
                        >
                          <div aria-disabled="true">{content}</div>
                        </Tooltip>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="border-t border-[var(--color-border)] p-2.5 space-y-1">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View Website"
          className={cn(
            'flex h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium text-[var(--color-slate)] transition-colors hover:bg-[var(--color-soft-white)] hover:text-[var(--color-charcoal)]',
            collapsed && 'justify-center px-0',
          )}
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>View Website</span>}
        </Link>

        <form action={signOutAdminAction}>
          <button
            type="submit"
            aria-label="Sign out"
            className={cn(
              'flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] font-medium text-[var(--color-slate)] transition-colors hover:bg-[var(--color-danger-bg)] hover:text-[var(--color-danger)]',
              collapsed && 'justify-center px-0',
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </form>
      </div>
    </aside>
  );
}
