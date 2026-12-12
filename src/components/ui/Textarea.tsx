import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { inputBaseClasses, inputStateClasses } from './Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ hasError = false, className, id, rows = 4, ...props }, ref) => {
    const describedBy = hasError && id ? `${id}-error` : id ? `${id}-helper` : undefined;

    return (
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={hasError || undefined}
        aria-describedby={props['aria-describedby'] ?? describedBy}
        className={cn(
          inputBaseClasses,
          'min-h-[96px] py-2.5 resize-y',
          hasError ? inputStateClasses.error : inputStateClasses.default,
          className,
        )}
        {...props}
      />
    );
  },
);

Textarea.displayName = 'Textarea';
