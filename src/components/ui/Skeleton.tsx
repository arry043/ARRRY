import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: 'xs' | 'md' | 'lg' | 'pill';
}

const roundedClasses = {
  xs: 'rounded-[var(--radius-xs)]',
  md: 'rounded-[var(--radius-md)]',
  lg: 'rounded-[var(--radius-lg)]',
  pill: 'rounded-[var(--radius-pill)]',
} as const;

export function Skeleton({
  rounded = 'xs',
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse bg-[var(--color-border)]/70',
        roundedClasses[rounded],
        className,
      )}
      {...props}
    />
  );
}
