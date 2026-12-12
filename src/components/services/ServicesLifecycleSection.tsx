import { servicesOverviewContent } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';

export function ServicesLifecycleSection() {
  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            End-to-End Capabilities
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            Every stage of the software lifecycle under one roof
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            You do not have to coordinate separate agencies for product design,
            frontend engineering, backend APIs, AI integration, testing, and
            cloud deployment. Engage ARRRY for one discipline or the entire
            journey.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-7">
          {servicesOverviewContent.lifecycle.map((stage, index) => (
            <li
              key={stage.step}
              className="relative flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-success-border)] bg-white font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {stage.step}
                </span>
                {index < servicesOverviewContent.lifecycle.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden h-px flex-1 bg-[var(--color-border)] lg:block"
                  />
                )}
              </div>
              <div className="mt-4">
                <h3 className="text-base font-medium text-[var(--color-charcoal)]">
                  {stage.label}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-slate)]">
                  {stage.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
