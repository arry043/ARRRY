import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  surface?: 'light' | 'dark';
  label?: string;
}

export function Divider({
  orientation = 'horizontal',
  surface = 'light',
  label,
  className,
  ...props
}: DividerProps) {
  const borderColor =
    surface === 'dark'
      ? 'border-[var(--color-border-dark)]'
      : 'border-[var(--color-border)]';

  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn('h-full w-px border-l', borderColor, className)}
        {...props}
      />
    );
  }

  if (label) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        className={cn('flex items-center gap-3', className)}
        {...props}
      >
        <div className={cn('h-px flex-1 border-t', borderColor)} />
        <span
          className={cn(
            'text-caption uppercase tracking-wider',
            surface === 'dark'
              ? 'text-[var(--color-muted-on-dark)]'
              : 'text-[var(--color-muted)]',
          )}
        >
          {label}
        </span>
        <div className={cn('h-px flex-1 border-t', borderColor)} />
      </div>
    );
  }

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={cn('w-full border-t', borderColor, className)}
      {...props}
    />
  );
}
