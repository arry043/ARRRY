'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ToastProvider } from '@/components/admin/ui/Toast';
import { AdminMobileDrawer } from './AdminMobileDrawer';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';

const SIDEBAR_STORAGE_KEY = 'arrry_admin_sidebar_collapsed';

export function AdminShell({
  ownerEmail,
  ownerInitials,
  unreadQueriesCount = 0,
  children,
}: {
  ownerEmail: string | null;
  ownerInitials: string;
  unreadQueriesCount?: number;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true') {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  return (
    <ToastProvider>
      <div className="flex min-h-dvh bg-[var(--color-soft-white)] text-[var(--color-charcoal)]">
        <AdminSidebar
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
          unreadQueriesCount={unreadQueriesCount}
        />
        <AdminMobileDrawer
          open={mobileOpen}
          onClose={closeMobile}
          unreadQueriesCount={unreadQueriesCount}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopbar
            onOpenMobileMenu={() => setMobileOpen(true)}
            ownerEmail={ownerEmail}
            ownerInitials={ownerInitials}
          />
          <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
