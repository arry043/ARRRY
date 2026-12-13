import type { ProcessStage } from '@/content/process';

export interface ProcessStageCardProps {
  stage: ProcessStage;
}

export function ProcessStageCard({ stage }: ProcessStageCardProps) {
  return (
    <article
      id={stage.id}
      className="grid grid-cols-1 gap-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 lg:grid-cols-12"
    >
      <div className="lg:col-span-5">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] font-mono text-xs font-semibold text-[var(--color-primary)]">
          {stage.number}
        </span>
        <h3 className="mt-4 text-heading-sm text-[var(--color-charcoal)]">
          {stage.name}
        </h3>
        <p className="mt-2 text-sm font-medium text-[var(--color-primary)]">
          {stage.shortIntro}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-slate)]">
          {stage.explanation}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 border-t border-[var(--color-border)] pt-5 sm:grid-cols-2 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
            Key Activities
          </p>
          <ul className="mt-3 space-y-2">
            {stage.activities.map((activity) => (
              <li
                key={activity}
                className="flex items-start gap-2 text-sm text-[var(--color-charcoal)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]"
                />
                <span>{activity}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
            Typical Outputs
          </p>
          <ul className="mt-3 space-y-2">
            {stage.deliverables.map((item) => (
              <li
                key={item}
                className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3 py-2 text-xs font-medium text-[var(--color-charcoal)]"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
