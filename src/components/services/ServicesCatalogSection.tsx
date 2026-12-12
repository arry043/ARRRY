import Link from 'next/link';
import { ArrowUpRight, BrainCircuit } from 'lucide-react';
import { serviceCategories } from '@/config/services';
import { servicesOverviewContent } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Badge } from '@/components/ui/Badge';
import { IconWrapper } from '@/components/ui/IconWrapper';

export function ServicesCatalogSection() {
  const coreService =
    serviceCategories.find((s) => s.isCore) ?? serviceCategories[0];

  return (
    <Section id="service-categories" surface="soft" spacing="lg" bordered>
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            Service Directory
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            Ten engineering disciplines, structured around real outcomes
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            Select any capability below to explore deliverables, technical
            approaches, verified stacks, and practical use cases.
          </p>
        </div>

        {/* Core Service Spotlight — AI & Machine Learning */}
        <div className="mt-10">
          <Link
            href={coreService.route}
            className="group grid grid-cols-1 gap-6 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-6 text-white shadow-[var(--shadow-elevated)] transition-[border-color,transform] duration-[var(--duration-standard)] hover:-translate-y-0.5 hover:border-[var(--color-primary-on-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-on-dark)] sm:p-8 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <IconWrapper variant="dark" size="lg">
                  <BrainCircuit className="h-6 w-6" aria-hidden="true" />
                </IconWrapper>
                <Badge variant="dark" dot>
                  Core Service · {coreService.id}
                </Badge>
              </div>
              <h3 className="mt-5 text-heading-md text-white">
                {coreService.title}
              </h3>
              <p className="mt-3 max-w-2xl text-body-sm leading-relaxed text-[var(--color-muted-on-dark)] sm:text-base">
                {coreService.shortDescription} Built around grounded retrieval,
                structured APIs, and human-reviewed workflows.
              </p>
            </div>

            <div className="flex flex-col justify-between gap-5 border-t border-[var(--color-border-dark)] pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <ul className="grid grid-cols-1 gap-2.5 text-xs text-[var(--color-muted-on-dark)] sm:grid-cols-2">
                <li className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] px-3 py-2">
                  LLM &amp; RAG Pipelines
                </li>
                <li className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] px-3 py-2">
                  AI Assistants &amp; Agents
                </li>
                <li className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] px-3 py-2">
                  Document Intelligence
                </li>
                <li className="rounded-[var(--radius-xs)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal)] px-3 py-2">
                  Predictive Analytics
                </li>
              </ul>

              <div className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-primary-on-dark)] group-hover:underline">
                <span>Explore {coreService.title}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        </div>

        {/* Grouped Clusters for Remaining 9 Services */}
        <div className="mt-12 space-y-12">
          {servicesOverviewContent.clusters.map((cluster) => {
            const clusterServices = serviceCategories.filter(
              (s) => s.cluster === cluster.id,
            );
            return (
              <div key={cluster.id}>
                <div className="flex flex-col justify-between gap-2 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-end">
                  <div>
                    <h3 className="text-heading-sm text-[var(--color-charcoal)]">
                      {cluster.label}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-slate)]">
                      {cluster.description}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    {clusterServices.length} Services
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {clusterServices.map((service) => (
                    <ServiceCard key={service.slug} service={service} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
