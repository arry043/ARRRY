import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export interface ServiceSubservicesProps {
  service: ServicePageData;
}

export function ServiceSubservices({ service }: ServiceSubservicesProps) {
  const layout = service.subservicesLayout;

  return (
    <Section id="subservices" surface="soft" spacing="lg" bordered>
      <Container>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Specialized Scope
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              {service.shortName} subservices &amp; deliverables
            </h2>
            <p className="mt-3 text-body-md text-[var(--color-slate)]">
              Every engagement is scoped around concrete modules and outcomes
              rather than vague retainers.
            </p>
          </div>
          <Badge variant="neutral" className="self-start md:self-auto">
            {service.subservices.length} Focus Areas
          </Badge>
        </div>

        {/* Layout A: Spotlight (lead pair + remaining grid) */}
        {layout === 'spotlight' && (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {service.subservices.map((item, idx) => {
              const isLead = idx < 2;
              return (
                <article
                  key={item.id}
                  className={cn(
                    'flex flex-col justify-between rounded-[var(--radius-md)] border p-6',
                    isLead
                      ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] text-white md:col-span-1 lg:col-span-2'
                      : 'border-[var(--color-border)] bg-white text-[var(--color-charcoal)] md:col-span-1 lg:col-span-2',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'font-mono text-xs font-semibold',
                          isLead
                            ? 'text-[var(--color-primary-on-dark)]'
                            : 'text-[var(--color-primary)]',
                        )}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {isLead && (
                        <Badge variant="dark" className="text-[11px]">
                          Primary Focus
                        </Badge>
                      )}
                    </div>
                    <h3
                      className={cn(
                        'mt-3 text-lg font-medium leading-snug',
                        isLead ? 'text-white' : 'text-[var(--color-charcoal)]',
                      )}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={cn(
                        'mt-2 text-sm leading-relaxed',
                        isLead
                          ? 'text-[var(--color-muted-on-dark)]'
                          : 'text-[var(--color-slate)]',
                      )}
                    >
                      {item.description}
                    </p>
                  </div>
                  <div
                    className={cn(
                      'mt-5 border-t pt-3.5 text-xs',
                      isLead
                        ? 'border-[var(--color-border-dark)] text-[var(--color-primary-on-dark)]'
                        : 'border-[var(--color-border)] text-[var(--color-primary)]',
                    )}
                  >
                    <span className="font-mono uppercase tracking-wider opacity-75">
                      Deliverable:{' '}
                    </span>
                    <span className="font-medium">{item.deliverable}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Layout B: Clean Editorial Grid */}
        {layout === 'grid' && (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {service.subservices.map((item, idx) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-6"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-3 text-lg font-medium text-[var(--color-charcoal)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-slate)]">
                    {item.description}
                  </p>
                </div>
                <div className="mt-5 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3 py-2 text-xs text-[var(--color-charcoal)]">
                  <span className="font-mono text-[11px] uppercase text-[var(--color-muted)]">
                    Output:{' '}
                  </span>
                  <span className="font-medium">{item.deliverable}</span>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Layout C: Architectural Numbered Rows */}
        {layout === 'numbered' && (
          <div className="mt-10 divide-y divide-[var(--color-border)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
            {service.subservices.map((item, idx) => (
              <article
                key={item.id}
                className="grid grid-cols-1 gap-4 p-5 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-6"
              >
                <div className="flex items-center gap-3 lg:col-span-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] font-mono text-xs font-semibold text-[var(--color-primary)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-base font-medium text-[var(--color-charcoal)]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-slate)] lg:col-span-5">
                  {item.description}
                </p>
                <div className="lg:col-span-3 lg:text-right">
                  <span className="inline-block rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1 text-xs font-medium text-[var(--color-charcoal)]">
                    {item.deliverable}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </Section>
  );
}
