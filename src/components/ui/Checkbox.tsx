import { forwardRef, type InputHTMLAttributes } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  hasError?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, hasError = false, id, className, ...props }, ref) => {
    return (
      <label
        htmlFor={id}
        className={cn(
          'group flex min-h-[40px] items-start gap-3 cursor-pointer select-none',
          props.disabled && 'cursor-not-allowed opacity-60',
          className,
        )}
      >
        <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            aria-invalid={hasError || undefined}
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              'flex h-5 w-5 items-center justify-center rounded-[var(--radius-xs)] border bg-white transition-colors duration-[var(--duration-fast)]',
              hasError
                ? 'border-[var(--color-danger)]'
                : 'border-[var(--color-border-strong)] group-hover:border-[var(--color-primary)]',
              'peer-checked:border-[var(--color-primary)] peer-checked:bg-[var(--color-primary)]',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-primary)] peer-focus-visible:ring-offset-2',
            )}
          >
            <Check className="h-3.5 w-3.5 text-white opacity-0 transition-opacity peer-checked:opacity-100" />
          </span>
          <Check
            aria-hidden="true"
            className="pointer-events-none absolute h-3.5 w-3.5 text-white opacity-0 transition-opacity peer-checked:opacity-100"
          />
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-medium text-[var(--color-charcoal)]">
            {label}
          </span>
          {description && (
            <span className="text-xs text-[var(--color-slate)]">{description}</span>
          )}
        </span>
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';
