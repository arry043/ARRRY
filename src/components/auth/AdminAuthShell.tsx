import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { Card } from '@/components/ui/Card';

export interface AdminAuthShellProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  children: ReactNode;
  showBackToSite?: boolean;
}

export function AdminAuthShell({
  title,
  subtitle,
  eyebrow = 'Administration',
  children,
  showBackToSite = true,
}: AdminAuthShellProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[var(--color-soft-white)] px-4 py-10 text-[var(--color-charcoal)]">
      <div className="w-full max-w-[420px] space-y-6">
        <div className="flex flex-col items-center text-center">
          <Logo variant="full" size="md" priority />
          <span className="mt-4 font-mono text-xs font-medium uppercase tracking-widest text-[var(--color-muted)]">
            {eyebrow}
          </span>
        </div>

        <Card variant="elevated" padding="lg" className="bg-white">
          <div className="space-y-1.5">
            <h1 className="text-heading-sm text-[var(--color-charcoal)]">{title}</h1>
            <p className="text-sm leading-relaxed text-[var(--color-slate)]">
              {subtitle}
            </p>
          </div>
          <div className="mt-6">{children}</div>
        </Card>

        {showBackToSite && (
          <div className="text-center">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-xs)] px-3 text-sm font-medium text-[var(--color-slate)] transition-colors hover:text-[var(--color-primary)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to website</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
