import type { ComponentType } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Cloud,
  Code2,
  Cpu,
  Globe,
  LifeBuoy,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Workflow,
} from 'lucide-react';
import { serviceCategories } from '@/config/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { IconWrapper } from '@/components/ui/IconWrapper';

const serviceIcons: Record<string, ComponentType<{ className?: string }>> = {
  'ai-machine-learning': BrainCircuit,
  'web-development': Globe,
  'mobile-app-development': Smartphone,
  'custom-software': Cpu,
  'ui-ux-design': Palette,
  'cloud-devops': Cloud,
  'backend-api-engineering': Server,
  automation: Workflow,
  'cybersecurity-qa': ShieldCheck,
  'maintenance-support': LifeBuoy,
};

export function ServicesOverview() {
  const coreService = serviceCategories.find((s) => s.isCore) ?? serviceCategories[0];
  const remainingServices = serviceCategories.filter((s) => s.slug !== coreService.slug);
  const CoreIcon = serviceIcons[coreService.slug] ?? BrainCircuit;

  return (
    <Section surface="white" spacing="lg">
      <Container>
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Capabilities
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              Ten disciplines. One engineering standard.
            </h2>
            <p className="mt-3 text-body-md text-[var(--color-slate)]">
              From AI systems and full-stack web products to cloud infrastructure
              and ongoing technical support.
            </p>
          </div>
          <div className="shrink-0">
            <ButtonLink
              href="/services"
              variant="secondary"
              size="md"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Explore All Services
            </ButtonLink>
          </div>
        </div>

        {/* Editorial Asymmetric Grid: Highlighted Core Service + 9 Supporting Services */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Core Service Spotlight (AI & Machine Learning) */}
          <Link
            href={`/services/${coreService.slug}`}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-6 text-white shadow-[var(--shadow-elevated)] transition-[border-color,transform] duration-[var(--duration-standard)] hover:-translate-y-0.5 hover:border-[var(--color-primary-on-dark)] sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <IconWrapper variant="dark" size="lg">
                  <CoreIcon className="h-6 w-6" aria-hidden="true" />
                </IconWrapper>
                <Badge variant="dark" dot>
                  Core Service
                </Badge>
              </div>

              <h3 className="mt-6 text-heading-md text-white">
                {coreService.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-on-dark)] sm:text-base">
                {coreService.shortDescription}
              </p>

              <ul className="mt-6 grid grid-cols-1 gap-2 border-t border-[var(--color-border-dark)] pt-5 text-xs text-[var(--color-muted-on-dark)] sm:grid-cols-2">
                <li>• LLM &amp; RAG Pipelines</li>
                <li>• Autonomous AI Agents</li>
                <li>• Custom AI Applications</li>
                <li>• Predictive Analytics</li>
              </ul>
            </div>

            <div className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary-on-dark)] group-hover:underline">
              <span>Explore {coreService.title}</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </div>
          </Link>

          {/* Supporting 9 Services Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:col-span-7">
            {remainingServices.map((service) => {
              const Icon = serviceIcons[service.slug] ?? Code2;
              return (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5 transition-[border-color,box-shadow,transform] duration-[var(--duration-fast)] hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <IconWrapper variant="subtle" size="sm">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </IconWrapper>
                      <ArrowUpRight
                        className="h-4 w-4 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-4 text-base font-medium text-[var(--color-charcoal)] group-hover:text-[var(--color-primary)]">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-slate)]">
                      {service.shortDescription}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}
