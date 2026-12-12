import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';

export interface ServiceTechnologiesProps {
  service: ServicePageData;
}

export function ServiceTechnologies({ service }: ServiceTechnologiesProps) {
  return (
    <Section surface="soft" spacing="md" bordered>
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Relevant Stack
            </p>
            <h2 className="mt-2 text-heading-md text-[var(--color-charcoal)]">
              Tools suited to {service.shortName}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-slate)]">
              We select proven, maintainable technologies matched to your
              project constraints—never adding tools merely to pad a stack.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {service.technologies.map((group) => (
              <div
                key={group.category}
                className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5"
              >
                <h3 className="text-sm font-medium text-[var(--color-charcoal)]">
                  {group.category}
                </h3>
                <ul className="mt-3.5 flex flex-wrap gap-2">
                  {group.items.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1 font-mono text-xs text-[var(--color-charcoal)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
