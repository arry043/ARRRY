import type { ReactNode } from 'react';

export function AdminPageHeader({
  title,
  description,
  meta,
  actions,
}: {
  title: string;
  description: string;
  meta?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-[var(--color-charcoal)] sm:text-[28px]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-slate)]">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {meta && (
          <span className="font-mono text-xs text-[var(--color-muted)]">
            {meta}
          </span>
        )}
        {actions}
      </div>
    </div>
  );
}
