import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type CardVariant =
  | 'standard'
  | 'elevated'
  | 'interactive'
  | 'service'
  | 'dark';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const variantClasses: Record<CardVariant, string> = {
  standard:
    'bg-white text-[var(--color-charcoal)] border border-[var(--color-border)] rounded-[var(--radius-md)]',
  elevated:
    'bg-white text-[var(--color-charcoal)] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-[var(--shadow-elevated)]',
  interactive:
    'bg-white text-[var(--color-charcoal)] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-[var(--shadow-card)] transition-[border-color,box-shadow,transform] duration-[var(--duration-standard)] ease-[var(--ease-standard)] hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-elevated)] hover:-translate-y-0.5',
  service:
    'group relative bg-white text-[var(--color-charcoal)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] transition-[border-color,box-shadow,transform] duration-[var(--duration-standard)] ease-[var(--ease-standard)] hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-elevated)]',
  dark:
    'bg-[var(--color-charcoal)] text-white border border-[var(--color-border-dark)] rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)]',
};

const paddingClasses = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
} as const;

export function Card({
  variant = 'standard',
  padding = 'md',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(variantClasses[variant], paddingClasses[padding], className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5', className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('text-lg font-medium leading-snug tracking-tight', className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-sm leading-relaxed text-[var(--color-slate)]', className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mt-4', className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mt-6 flex items-center justify-between gap-3', className)}
      {...props}
    />
  );
}
