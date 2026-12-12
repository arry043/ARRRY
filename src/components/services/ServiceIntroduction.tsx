import { AlertCircle, CheckCircle2, Compass } from 'lucide-react';
import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';

export interface ServiceIntroductionProps {
  service: ServicePageData;
}

export function ServiceIntroduction({ service }: ServiceIntroductionProps) {
  const { introduction } = service;

  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: What It Means & What ARRRY Delivers */}
          <div className="lg:col-span-6">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Service Overview
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              What {service.shortName} unlocks for your product
            </h2>
            <p className="mt-4 text-body-md leading-relaxed text-[var(--color-slate)]">
              {introduction.summary}
            </p>

            <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary-deep)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>What ARRRY Delivers</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-charcoal)]">
                {introduction.whatArrryDelivers}
              </p>
            </div>
          </div>

          {/* Right: Problems Addressed & When to Consider */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-charcoal)]">
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Business Problems Addressed</span>
              </div>
              <ul className="mt-4 space-y-3">
                {introduction.problemsAddressed.map((problem) => (
                  <li
                    key={problem}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-slate)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]"
                    />
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-charcoal)]">
                <Compass
                  className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>When to Consider This Service</span>
              </div>
              <ul className="mt-4 space-y-3">
                {introduction.whenToConsider.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-slate)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-charcoal)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
