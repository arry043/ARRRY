'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { arrryTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface DemoContainerProps {
  children: ReactNode;
  label: string;
  surface?: 'light' | 'dark';
  className?: string;
}

export function DemoContainer({
  children,
  label,
  surface = 'light',
  className,
}: DemoContainerProps) {
  return (
    <div
      role="region"
      aria-label={label}
      className={cn(
        'w-full overflow-hidden rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-elevated)] sm:p-5',
        surface === 'dark'
          ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white'
          : 'border-[var(--color-border)] bg-white text-[var(--color-charcoal)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface DemoToolbarProps {
  title: string;
  badge?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  surface?: 'light' | 'dark';
}

export function DemoToolbar({
  title,
  badge = 'Interactive Demo',
  icon,
  actions,
  surface = 'light',
}: DemoToolbarProps) {
  const isDark = surface === 'dark';

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 border-b pb-3',
        isDark ? 'border-[var(--color-border-dark)]' : 'border-[var(--color-border)]',
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {icon && <span className="shrink-0">{icon}</span>}
        <span
          className={cn(
            'truncate font-mono text-[11px] font-medium uppercase tracking-wider',
            isDark ? 'text-[var(--color-muted-on-dark)]' : 'text-[var(--color-slate)]',
          )}
        >
          {title}
        </span>
        <span
          className={cn(
            'shrink-0 rounded-[var(--radius-pill)] border px-2 py-0.5 text-[10px] font-medium',
            isDark
              ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] text-[var(--color-primary-on-dark)]'
              : 'border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] text-[var(--color-primary-deep)]',
          )}
        >
          {badge}
        </span>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-1.5">{actions}</div>}
    </div>
  );
}

export interface DemoStatusProps {
  tone?: 'neutral' | 'running' | 'success' | 'warning';
  text: string;
  surface?: 'light' | 'dark';
}

export function DemoStatus({
  tone = 'neutral',
  text,
  surface = 'light',
}: DemoStatusProps) {
  const isDark = surface === 'dark';
  const dotClass =
    tone === 'success'
      ? 'bg-[var(--color-primary)]'
      : tone === 'warning'
        ? 'bg-[var(--color-warning)]'
        : tone === 'running'
          ? 'bg-[var(--color-primary-on-dark)] animate-pulse'
          : 'bg-[var(--color-muted)]';

  return (
    <div
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-2 rounded-[var(--radius-xs)] border px-2.5 py-1 text-[11px] font-medium',
        isDark
          ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] text-[var(--color-muted-on-dark)]'
          : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', dotClass)} />
      <span>{text}</span>
    </div>
  );
}

export interface DemoCodeBlockProps {
  label: string;
  code: string;
  surface?: 'light' | 'dark';
}

export function DemoCodeBlock({
  label,
  code,
  surface = 'dark',
}: DemoCodeBlockProps) {
  const isDark = surface === 'dark';

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[var(--radius-xs)] border',
        isDark
          ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)]'
          : 'border-[var(--color-border)] bg-[var(--color-soft-white)]',
      )}
    >
      <div
        className={cn(
          'border-b px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider',
          isDark
            ? 'border-[var(--color-border-dark)] text-[var(--color-muted-on-dark)]'
            : 'border-[var(--color-border)] text-[var(--color-slate)]',
        )}
      >
        {label}
      </div>
      <pre
        className={cn(
          'max-h-[150px] overflow-x-auto overflow-y-auto p-3 font-mono text-[11px] leading-relaxed',
          isDark ? 'text-[var(--color-muted-on-dark)]' : 'text-[var(--color-charcoal)]',
        )}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

export interface DemoChartBar {
  label: string;
  value: number;
  maxValue: number;
}

export function DemoChart({
  title,
  bars,
}: {
  title: string;
  bars: readonly DemoChartBar[];
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-slate)]">
          {title}
        </span>
        <span className="font-mono text-[10px] text-[var(--color-muted)]">
          Sample Data
        </span>
      </div>
      <div className="mt-3 grid grid-cols-4 items-end gap-2.5 h-[84px]">
        {bars.map((bar) => {
          const pct = Math.max(12, Math.min(100, Math.round((bar.value / bar.maxValue) * 100)));
          return (
            <div key={bar.label} className="flex h-full flex-col items-center justify-end gap-1">
              <span className="font-mono text-[10px] font-medium text-[var(--color-charcoal)]">
                {bar.value}
              </span>
              <div className="flex w-full flex-1 items-end rounded-[2px] bg-[var(--color-soft-white)] p-0.5">
                <motion.div
                  initial={false}
                  animate={{ height: `${pct}%` }}
                  transition={prefersReducedMotion ? { duration: 0.01 } : arrryTransition}
                  className="w-full rounded-[2px] bg-[var(--color-primary)]"
                />
              </div>
              <span className="font-mono text-[10px] text-[var(--color-muted)]">
                {bar.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DemoDeviceFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-[272px] rounded-[22px] border-2 border-[var(--color-charcoal)] bg-white p-3.5 shadow-[var(--shadow-card)]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[var(--color-border-strong)]"
      />
      {children}
    </div>
  );
}
