import { ArrowRight } from 'lucide-react';
import { ctaLinks } from '@/config/navigation';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ButtonLink } from '@/components/ui/ButtonLink';

export function FinalCTA() {
  return (
    <Section
      surface="charcoal-deep"
      spacing="lg"
      className="overflow-hidden border-t border-[var(--color-border-dark)]"
    >
      {/* Subtle Brand Radial Accent */}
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
          Start a Conversation
        </p>
        <h2 className="mt-3 text-display-md text-white">
          Have an Idea? Let&apos;s Build It.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-body-lg text-[var(--color-muted-on-dark)]">
          Tell us what you&apos;re planning to build, improve, or automate.
          Let&apos;s find the right technology path together.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink
            href={ctaLinks.primary.href}
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Start Your Project
          </ButtonLink>
          <ButtonLink
            href={ctaLinks.secondary.href}
            variant="outline"
            size="lg"
            className="border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white hover:border-[var(--color-primary-on-dark)] hover:bg-[var(--color-charcoal)] hover:text-[var(--color-primary-on-dark)]"
          >
            Explore Our Services
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
