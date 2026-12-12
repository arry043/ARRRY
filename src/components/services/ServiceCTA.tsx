import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ButtonLink } from '@/components/ui/ButtonLink';

export interface ServiceCTAProps {
  eyebrow?: string;
  heading?: string;
  description: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function ServiceCTA({
  eyebrow = 'Start a Project',
  heading = "Let's Build Something That Works for Your Business.",
  description,
  primaryLabel = 'Discuss Your Project',
  primaryHref = '/contact',
  secondaryLabel = 'Explore Other Services',
  secondaryHref = '/services',
}: ServiceCTAProps) {
  return (
    <Section
      surface="charcoal-deep"
      spacing="lg"
      className="overflow-hidden border-t border-[var(--color-border-dark)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 120, 98, 0.45) 0%, rgba(28, 34, 43, 0) 70%)',
        }}
      />

      <Container size="narrow" className="relative z-10 text-center">
        <p className="text-caption uppercase tracking-wider text-[var(--color-primary-on-dark)]">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-display-md text-white">{heading}</h2>
        <p className="mx-auto mt-4 max-w-xl text-body-lg text-[var(--color-muted-on-dark)]">
          {description}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink
            href={primaryHref}
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            {primaryLabel}
          </ButtonLink>
          <ButtonLink
            href={secondaryHref}
            variant="outline"
            size="lg"
            className="border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white hover:border-[var(--color-primary-on-dark)] hover:bg-[var(--color-charcoal)] hover:text-[var(--color-primary-on-dark)]"
          >
            {secondaryLabel}
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
