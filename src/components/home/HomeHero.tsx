import { ArrowRight } from 'lucide-react';
import { ctaLinks } from '@/config/navigation';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { FadeIn, ScaleIn } from '@/components/motion';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { HeroVisual } from '@/components/home/HeroVisual';

export function HomeHero() {
  return (
    <Section surface="white" spacing="lg" className="overflow-hidden border-b border-[var(--color-border)]">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: Brand Positioning & Primary CTAs */}
          <FadeIn trigger="mount" className="lg:col-span-6">
            <Badge variant="status" className="mb-5">
              ARRRY — Software Development Studio
            </Badge>

            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              Your Idea, Our Code.
            </h1>

            <p className="mt-4 text-heading-sm font-normal text-[var(--color-primary)]">
              We Turn Ideas Into Powerful Digital Products.
            </p>

            <p className="mt-5 max-w-xl text-body-lg text-[var(--color-slate)]">
              We design, build, and scale websites, mobile applications,
              AI-powered solutions, and custom software that help businesses
              move forward—from strategy and UX through deployment and ongoing
              support.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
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
                variant="secondary"
                size="lg"
              >
                {ctaLinks.secondary.label}
              </ButtonLink>
            </div>
          </FadeIn>

          {/* Right: Signature Motion Visual */}
          <ScaleIn trigger="mount" delay={0.08} className="lg:col-span-6">
            <HeroVisual />
          </ScaleIn>
        </div>
      </Container>
    </Section>
  );
}
