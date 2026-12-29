import type { ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export interface DashboardMetricProps {
  label: string;
  value: number | null;
  supportingText: string;
  icon: ReactNode;
  error?: boolean;
  secondaryBadge?: ReactNode;
}

export function DashboardMetric({
  label,
  value,
  supportingText,
  icon,
  error = false,
  secondaryBadge,
}: DashboardMetricProps) {
  return (
    <Card
      variant="standard"
      padding="md"
      className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] bg-white"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-[var(--color-slate)]">
          {label}
        </span>
        <span
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>

      <div className="mt-3">
        {error || value === null ? (
          <div className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-danger)]">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Unavailable</span>
          </div>
        ) : (
          <div className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--color-charcoal)] tabular-nums">
            {value.toLocaleString('en-IN')}
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[var(--color-muted)]">{supportingText}</span>
        {secondaryBadge}
      </div>
    </Card>
  );
}
