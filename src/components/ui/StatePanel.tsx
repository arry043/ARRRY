import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconWrapper } from './IconWrapper';

export interface StatePanelProps {
  variant: 'empty' | 'error' | 'loading';
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function StatePanel({
  variant,
  title,
  description,
  action,
  className,
}: StatePanelProps) {
  const icon =
    variant === 'error' ? (
      <AlertTriangle className="h-5 w-5 text-[var(--color-danger)]" />
    ) : variant === 'loading' ? (
      <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
    ) : (
      <Inbox className="h-5 w-5 text-[var(--color-primary)]" />
    );

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white px-6 py-12 text-center',
        className,
      )}
    >
      <IconWrapper
        variant={variant === 'error' ? 'neutral' : 'subtle'}
        size="lg"
        className="mb-4"
      >
        {icon}
      </IconWrapper>
      <h2 className="text-lg font-medium text-[var(--color-charcoal)]">{title}</h2>
      {description && (
        <p className="mt-2 max-w-md text-sm text-[var(--color-slate)]">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex items-center gap-3">{action}</div>}
    </div>
  );
}
