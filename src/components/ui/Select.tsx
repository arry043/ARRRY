import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { inputBaseClasses, inputStateClasses } from './Input';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  placeholder?: string;
  hasError?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ options, placeholder, hasError = false, className, id, ...props }, ref) => {
    const describedBy = hasError && id ? `${id}-error` : id ? `${id}-helper` : undefined;

    return (
      <div className="relative">
        <select
          ref={ref}
          id={id}
          aria-invalid={hasError || undefined}
          aria-describedby={props['aria-describedby'] ?? describedBy}
          className={cn(
            inputBaseClasses,
            'h-10 min-h-[40px] appearance-none pr-10 cursor-pointer',
            hasError ? inputStateClasses.error : inputStateClasses.default,
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-slate)]"
        />
      </div>
    );
  },
);

Select.displayName = 'Select';
