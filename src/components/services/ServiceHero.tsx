import { ArrowRight } from 'lucide-react';
import type { ServicePageData } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ServiceBreadcrumbs } from '@/components/services/ServiceBreadcrumbs';
import { ServiceVisual } from '@/components/services/ServiceVisual';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { cn } from '@/lib/utils';

export interface ServiceHeroProps {
  service: ServicePageData;
}

export function ServiceHero({ service }: ServiceHeroProps) {
  const isDark = service.heroVariant === 'dark-core';
  const isSoft = service.heroVariant === 'soft-architectural';

  return (
    <Section
      surface={isDark ? 'charcoal-deep' : isSoft ? 'soft' : 'white'}
      spacing="lg"
      className={cn(
        'overflow-hidden border-b',
        isDark ? 'border-[var(--color-border-dark)]' : 'border-[var(--color-border)]',
      )}
    >
      {isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(0, 120, 98, 0.55) 0%, rgba(28, 34, 43, 0) 70%)',
          }}
        />
      )}

      <Container className="relative z-10">
        <ServiceBreadcrumbs
          currentTitle={service.title}
          surface={isDark ? 'dark' : 'light'}
        />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Badge
              variant={isDark ? 'dark' : 'status'}
              dot
              className="mb-5"
            >
              {service.heroEyebrow}
            </Badge>

            <h1
              className={`text-display-xl ${
                isDark ? 'text-white' : 'text-[var(--color-charcoal)]'
              }`}
            >
              {service.heroHeadline}
            </h1>

            <p
              className={`mt-5 max-w-xl text-body-lg ${
                isDark
                  ? 'text-[var(--color-muted-on-dark)]'
                  : 'text-[var(--color-slate)]'
              }`}
            >
              {service.heroDescription}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <ButtonLink
                href={`/contact?service=${service.slug}`}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Discuss Your Project
              </ButtonLink>
              <ButtonLink
                href="#subservices"
                variant={isDark ? 'outline' : 'secondary'}
                size="lg"
                className={
                  isDark
                    ? 'border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white hover:border-[var(--color-primary-on-dark)] hover:bg-[var(--color-charcoal)] hover:text-[var(--color-primary-on-dark)]'
                    : undefined
                }
              >
                Explore Capabilities
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ServiceVisual slug={service.slug} title={service.shortName} />
          </div>
        </div>
      </Container>
    </Section>
  );
}
