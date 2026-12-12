import { Check, Layers, PackageCheck } from 'lucide-react';
import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';

export interface ServiceCapabilitiesProps {
  service: ServicePageData;
}

export function ServiceCapabilities({ service }: ServiceCapabilitiesProps) {
  return (
    <Section id="capabilities" surface="white" spacing="lg">
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            Capabilities &amp; Deliverables
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            Engineering depth paired with tangible outputs
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            Clear distinction between the technical capabilities ARRRY applies
            and the concrete artifacts delivered to your team.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Technical Capabilities */}
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-white text-[var(--color-primary)]">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-heading-sm text-[var(--color-charcoal)]">
                Technical Capabilities
              </h3>
            </div>
            <ul className="mt-6 space-y-3.5">
              {service.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[var(--color-charcoal)]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Project Deliverables */}
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] text-[var(--color-primary-on-dark)]">
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-heading-sm text-[var(--color-charcoal)]">
                What You Receive
              </h3>
            </div>
            <ul className="mt-6 space-y-3.5">
              {service.deliverables.map((deliverable, idx) => (
                <li
                  key={deliverable}
                  className="flex items-start gap-3 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3.5 py-2.5 text-sm text-[var(--color-charcoal)]"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--color-primary)] pt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{deliverable}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
