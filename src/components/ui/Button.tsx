import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'dark'
  | 'link';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const buttonVariantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-deep)] shadow-[var(--shadow-card)]',
  secondary:
    'bg-white text-[var(--color-primary)] border border-[var(--color-primary)] hover:bg-[var(--color-primary-subtle)] active:bg-[var(--color-primary-light)]',
  outline:
    'bg-white text-[var(--color-charcoal)] border border-[var(--color-border)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-soft-white)] active:bg-[var(--color-border)]',
  ghost:
    'bg-transparent text-[var(--color-slate)] hover:text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)] active:bg-[var(--color-border)]',
  dark:
    'bg-[var(--color-charcoal)] text-white hover:bg-[var(--color-charcoal-deep)] active:bg-black shadow-[var(--shadow-card)]',
  link:
    'bg-transparent text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] underline-offset-4 hover:underline px-0 h-auto min-h-0',
};

export const buttonSizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 min-h-[36px] px-3.5 text-sm gap-1.5',
  md: 'h-10 min-h-[40px] px-4.5 text-sm gap-2',
  lg: 'h-12 min-h-[48px] px-6 text-[0.9375rem] gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          'inline-flex items-center justify-center rounded-[var(--radius-xs)] font-medium select-none cursor-pointer',
          variant === 'link' ? 'whitespace-normal text-left' : 'whitespace-nowrap',
          'transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)]',
          'active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2',
          buttonVariantClasses[variant],
          variant !== 'link' && buttonSizeClasses[size],
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  },
);

Button.displayName = 'Button';
