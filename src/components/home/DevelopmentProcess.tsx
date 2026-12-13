import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { processSteps } from '@/content/home';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { FadeIn } from '@/components/motion';

export function DevelopmentProcess() {
  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Delivery Lifecycle
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              From initial idea to sustained operation
            </h2>
            <p className="mt-3 text-body-md text-[var(--color-slate)]">
              A predictable seven-stage process designed to eliminate guesswork
              and keep engineering aligned with business goals.
            </p>
          </div>
          <Link
            href="/process"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
          >
            <span>Explore Full Process</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop: Connected Horizontal Timeline | Mobile: Connected Vertical Timeline */}
        <FadeIn>
          <ol className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-7 lg:gap-4">
          {processSteps.map((step, index) => (
            <li
              key={step.step}
              className="relative flex gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5 lg:flex-col lg:gap-3 lg:p-4"
            >
              <div className="flex shrink-0 flex-col items-center lg:flex-row lg:justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {step.step}
                </span>
                {index < processSteps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mt-2 h-full w-px bg-[var(--color-border)] lg:mt-0 lg:h-px lg:w-full lg:ml-2"
                  />
                )}
              </div>

              <div>
                <h3 className="text-base font-medium text-[var(--color-charcoal)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-slate)]">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
          </ol>
        </FadeIn>
      </Container>
    </Section>
  );
}
