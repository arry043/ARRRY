import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  surface?: 'light' | 'dark';
  label?: string;
  className?: string;
}

const sizes = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
} as const;

export function Spinner({
  size = 'md',
  surface = 'light',
  label = 'Loading',
  className,
}: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className="inline-flex items-center">
      <Loader2
        aria-hidden="true"
        className={cn(
          'animate-spin',
          surface === 'dark'
            ? 'text-[var(--color-primary-on-dark)]'
            : 'text-[var(--color-primary)]',
          sizes[size],
          className,
        )}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
