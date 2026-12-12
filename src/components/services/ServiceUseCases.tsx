import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';

export interface ServiceUseCasesProps {
  service: ServicePageData;
}

export function ServiceUseCases({ service }: ServiceUseCasesProps) {
  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Practical Scenarios
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              Where {service.shortName} fits in practice
            </h2>
            <p className="mt-3 text-body-md text-[var(--color-slate)]">
              Illustrative scenarios showing common operational bottlenecks and
              how ARRRY structures a solution.
            </p>
          </div>
          <Badge variant="neutral" className="self-start md:self-auto">
            Illustrative Scenarios
          </Badge>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {service.useCases.map((useCase) => (
            <article
              key={useCase.scenario}
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)]"
            >
              <div>
                <h3 className="text-lg font-medium text-[var(--color-charcoal)]">
                  {useCase.scenario}
                </h3>
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                      Challenge
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--color-slate)]">
                      {useCase.problem}
                    </p>
                  </div>
                  <div className="border-t border-[var(--color-border)] pt-3">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-primary)]">
                      ARRRY Approach
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--color-charcoal)]">
                      {useCase.solution}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
