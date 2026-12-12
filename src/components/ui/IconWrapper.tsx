import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface IconWrapperProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'subtle' | 'neutral' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

const variantClasses = {
  primary: 'bg-[var(--color-primary)] text-white',
  subtle:
    'bg-[var(--color-primary-light)] text-[var(--color-primary)] border border-[var(--color-success-border)]',
  neutral:
    'bg-[var(--color-soft-white)] text-[var(--color-charcoal)] border border-[var(--color-border)]',
  dark: 'bg-[var(--color-charcoal-deep)] text-[var(--color-primary-on-dark)] border border-[var(--color-border-dark)]',
} as const;

const sizeClasses = {
  sm: 'h-8 w-8 rounded-[var(--radius-xs)]',
  md: 'h-10 w-10 rounded-[var(--radius-md)]',
  lg: 'h-12 w-12 rounded-[var(--radius-lg)]',
} as const;

export function IconWrapper({
  variant = 'subtle',
  size = 'md',
  className,
  children,
  ...props
}: IconWrapperProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
