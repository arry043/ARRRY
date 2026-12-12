'use client';

import { cn } from '@/lib/utils';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  legend: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  hasError?: boolean;
  className?: string;
}

export function RadioGroup({
  name,
  legend,
  options,
  value,
  onChange,
  hasError = false,
  className,
}: RadioGroupProps) {
  return (
    <fieldset className={cn('flex flex-col gap-2', className)}>
      <legend className="mb-1 text-sm font-medium text-[var(--color-charcoal)]">
        {legend}
      </legend>
      <div className="flex flex-col gap-2">
        {options.map((option) => {
          const isChecked = value === option.value;
          const optionId = `${name}-${option.value}`;
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                'group flex min-h-[40px] items-start gap-3 rounded-[var(--radius-xs)] border px-3.5 py-2.5 cursor-pointer select-none transition-colors duration-[var(--duration-fast)]',
                isChecked
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)]'
                  : hasError
                    ? 'border-[var(--color-danger)] bg-white'
                    : 'border-[var(--color-border)] bg-white hover:border-[var(--color-border-strong)]',
                option.disabled && 'cursor-not-allowed opacity-60',
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={isChecked}
                disabled={option.disabled}
                onChange={() => onChange?.(option.value)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors',
                  isChecked
                    ? 'border-[var(--color-primary)] bg-white'
                    : 'border-[var(--color-border-strong)] bg-white',
                  'peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-primary)] peer-focus-visible:ring-offset-2',
                )}
              >
                {isChecked && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
                )}
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-[var(--color-charcoal)]">
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-xs text-[var(--color-slate)]">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
