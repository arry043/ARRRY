import { ArrowRight } from 'lucide-react';
import { servicesOverviewContent } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ServicesEcosystemVisual } from '@/components/services/ServicesEcosystemVisual';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';

export function ServicesOverviewHero() {
  const { hero } = servicesOverviewContent;

  return (
    <Section
      surface="white"
      spacing="lg"
      className="overflow-hidden border-b border-[var(--color-border)]"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Badge variant="status" className="mb-5">
              {hero.eyebrow}
            </Badge>

            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              {hero.headline}
            </h1>

            <p className="mt-5 max-w-xl text-body-lg text-[var(--color-slate)]">
              {hero.description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <ButtonLink
                href={hero.primaryCtaHref}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {hero.primaryCtaLabel}
              </ButtonLink>
              <ButtonLink
                href={hero.secondaryCtaHref}
                variant="secondary"
                size="lg"
              >
                {hero.secondaryCtaLabel}
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ServicesEcosystemVisual />
          </div>
        </div>
      </Container>
    </Section>
  );
}
