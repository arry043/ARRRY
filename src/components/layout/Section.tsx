import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  surface?: 'white' | 'soft' | 'subtle-teal' | 'charcoal' | 'charcoal-deep';
  spacing?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
}

const surfaceStyles = {
  white: 'bg-white text-[var(--color-charcoal)]',
  soft: 'bg-[var(--color-soft-white)] text-[var(--color-charcoal)]',
  'subtle-teal': 'bg-[var(--color-primary-subtle)] text-[var(--color-charcoal)]',
  charcoal: 'bg-[var(--color-charcoal)] text-white',
  'charcoal-deep': 'bg-[var(--color-charcoal-deep)] text-white',
} as const;

const spacingStyles = {
  none: '',
  sm: 'py-10 sm:py-12',
  md: 'py-14 sm:py-16 lg:py-20',
  lg: 'py-16 sm:py-20 lg:py-24',
} as const;

export function Section({
  surface = 'white',
  spacing = 'md',
  bordered = false,
  className,
  children,
  ...props
}: SectionProps) {
  const isDark = surface === 'charcoal' || surface === 'charcoal-deep';

  return (
    <section
      className={cn(
        'relative',
        surfaceStyles[surface],
        spacingStyles[spacing],
        bordered &&
          (isDark
            ? 'border-y border-[var(--color-border-dark)]'
            : 'border-y border-[var(--color-border)]'),
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
