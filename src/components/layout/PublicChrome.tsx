'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';

export function PublicChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  if (isAdminRoute) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--color-soft-white)]">
        <div id="main-content" tabIndex={-1} className="min-h-dvh flex-1 outline-none">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div id="main-content" tabIndex={-1} className="min-h-[calc(100dvh-4rem)] flex-1 outline-none">
        {children}
      </div>
      <Footer />
    </div>
  );
}
