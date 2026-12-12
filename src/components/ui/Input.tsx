import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const inputBaseClasses =
  'w-full rounded-[var(--radius-xs)] border bg-white px-3.5 text-sm text-[var(--color-charcoal)] placeholder:text-[var(--color-muted)] transition-[border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-standard)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[var(--color-soft-white)] disabled:opacity-60';

export const inputStateClasses = {
  default:
    'border-[var(--color-border)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-primary)] focus:shadow-[var(--focus-ring)]',
  error:
    'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:shadow-[0_0_0_3px_rgba(180,35,24,0.16)]',
} as const;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ hasError = false, className, id, ...props }, ref) => {
    const describedBy = hasError && id ? `${id}-error` : id ? `${id}-helper` : undefined;

    return (
      <input
        ref={ref}
        id={id}
        aria-invalid={hasError || undefined}
        aria-describedby={props['aria-describedby'] ?? describedBy}
        className={cn(
          inputBaseClasses,
          'h-10 min-h-[40px]',
          hasError ? inputStateClasses.error : inputStateClasses.default,
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = 'Input';
