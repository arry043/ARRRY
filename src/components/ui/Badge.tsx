import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'status' | 'dark';
  dot?: boolean;
}

const variantClasses = {
  primary:
    'bg-[var(--color-primary-light)] text-[var(--color-primary-deep)] border border-[var(--color-success-border)]',
  neutral:
    'bg-[var(--color-soft-white)] text-[var(--color-slate)] border border-[var(--color-border)]',
  success:
    'bg-[var(--color-success-bg)] text-[var(--color-primary-deep)] border border-[var(--color-success-border)]',
  warning:
    'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border border-[var(--color-warning-border)]',
  danger:
    'bg-[var(--color-danger-bg)] text-[var(--color-danger)] border border-[var(--color-danger-border)]',
  status:
    'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border border-[var(--color-success-border)]',
  dark:
    'bg-[var(--color-charcoal-deep)] text-[var(--color-primary-on-dark)] border border-[var(--color-border-dark)]',
} as const;

export function Badge({
  variant = 'neutral',
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] px-2.5 py-0.5 text-xs font-medium leading-5',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {(dot || variant === 'status') && (
        <span
          aria-hidden="true"
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            variant === 'warning'
              ? 'bg-[var(--color-warning)]'
              : variant === 'danger'
                ? 'bg-[var(--color-danger)]'
                : variant === 'neutral'
                  ? 'bg-[var(--color-slate)]'
                  : variant === 'dark'
                    ? 'bg-[var(--color-primary-on-dark)]'
                    : 'bg-[var(--color-primary)]',
          )}
        />
      )}
      {children}
    </span>
  );
}
