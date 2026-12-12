import { ArrowRight } from 'lucide-react';
import { processSteps } from '@/content/home';
import { servicesOverviewContent } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ButtonLink } from '@/components/ui/ButtonLink';

export function ServicesProcessPreview() {
  const { eyebrow, title, description, ctaLabel, ctaHref } =
    servicesOverviewContent.processPreview;

  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="grid grid-cols-1 gap-8 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              {eyebrow}
            </p>
            <h2 className="mt-2 text-heading-md text-[var(--color-charcoal)]">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-slate)] sm:text-base">
              {description}
            </p>
            <div className="mt-6">
              <ButtonLink
                href={ctaHref}
                variant="secondary"
                size="md"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {ctaLabel}
              </ButtonLink>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
            {processSteps.slice(0, 4).map((step) => (
              <div
                key={step.step}
                className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-4"
              >
                <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {step.step}
                </span>
                <h3 className="mt-2 text-sm font-medium text-[var(--color-charcoal)]">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-slate)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
