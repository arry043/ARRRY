import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';

export interface ServiceProcessProps {
  service: ServicePageData;
}

export function ServiceProcess({ service }: ServiceProcessProps) {
  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Development Approach
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              How ARRRY delivers {service.shortName}
            </h2>
            <p className="mt-3 text-body-md text-[var(--color-slate)]">
              A structured six-stage workflow tailored specifically to{' '}
              {service.title.toLowerCase()} engagements.
            </p>
          </div>
          <Link
            href="/process"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
          >
            <span>Explore Full Delivery Process</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {service.process.map((item) => (
            <li
              key={item.step}
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-5"
            >
              <div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-success-border)] bg-white font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-medium text-[var(--color-charcoal)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-slate)]">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
