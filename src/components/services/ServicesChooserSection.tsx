'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getServiceBySlug, type ServiceClusterId } from '@/config/services';
import { servicesOverviewContent } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { getServiceIcon } from '@/components/services/service-icons';
import { cn } from '@/lib/utils';

type FilterId = 'all' | 'product-experience' | 'systems-intelligence' | 'infrastructure-care';

const filterOptions: readonly { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All Needs' },
  { id: 'product-experience', label: 'Web, Mobile & UX' },
  { id: 'systems-intelligence', label: 'AI, Systems & APIs' },
  { id: 'infrastructure-care', label: 'Cloud, QA & Care' },
];

function matchesCluster(cluster: ServiceClusterId, filter: FilterId): boolean {
  if (filter === 'all') return true;
  if (filter === 'systems-intelligence' && cluster === 'core-ai') return true;
  return cluster === filter;
}

export function ServicesChooserSection() {
  const [selectedFilter, setSelectedFilter] = useState<FilterId>('all');

  const items = servicesOverviewContent.decisionGuide.filter((entry) => {
    const svc = getServiceBySlug(entry.slug);
    return svc ? matchesCluster(svc.cluster, selectedFilter) : false;
  });

  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              How to Choose
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              Match your business need to the right capability
            </h2>
            <p className="mt-3 text-body-md text-[var(--color-slate)]">
              Not sure where a project starts? Find the problem closest to yours
              below to jump straight to the matching service.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter service recommendations"
            className="flex flex-wrap gap-2"
          >
            {filterOptions.map((opt) => {
              const active = selectedFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedFilter(opt.id)}
                  className={cn(
                    'min-h-[40px] rounded-[var(--radius-xs)] border px-3.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                      : 'border-[var(--color-border)] bg-white text-[var(--color-slate)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-charcoal)]',
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => {
            const service = getServiceBySlug(item.slug);
            if (!service) return null;
            const Icon = getServiceIcon(service.slug);

            return (
              <Link
                key={item.slug}
                href={service.route}
                className="group flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5 transition-[border-color,box-shadow] duration-[var(--duration-fast)] hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-medium text-[var(--color-charcoal)] group-hover:text-[var(--color-primary)]">
                      {item.need}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-slate)]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-3 py-1.5 text-xs font-medium text-[var(--color-charcoal)] transition-colors group-hover:border-[var(--color-primary)] group-hover:bg-[var(--color-primary-subtle)] group-hover:text-[var(--color-primary)] sm:self-center">
                  <span>{service.shortName}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
