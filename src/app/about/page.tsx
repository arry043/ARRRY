import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { serviceCategories } from '@/config/services';
import { aboutContent } from '@/content/about';
import { createPageMetadata } from '@/lib/metadata';
import { createWebPageJsonLd } from '@/lib/structured-data';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { FadeIn, StaggerGroup, StaggerItem } from '@/components/motion';
import { AboutDeliveryVisual } from '@/components/about/AboutDeliveryVisual';
import { BrandIdentitySection } from '@/components/about/BrandIdentitySection';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';

export const metadata = createPageMetadata({
  title: 'About ARRRY | Software & AI Development Studio',
  absoluteTitle: true,
  description:
    'Learn how ARRRY partners with startups and businesses to design, engineer, and support AI-powered and custom software products from discovery to production.',
  path: '/about',
});

export default function AboutPage() {
  const { hero, introduction, mission, vision, principles } = aboutContent;
  const jsonLd = createWebPageJsonLd({
    type: 'AboutPage',
    name: 'About ARRRY | Software & AI Development Studio',
    description:
      'Learn how ARRRY partners with startups and businesses to design, engineer, and support AI-powered and custom software products from discovery to production.',
    path: '/about',
  });

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero */}
      <Section
        surface="white"
        spacing="lg"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <FadeIn trigger="mount" className="max-w-3xl">
            <Badge variant="status" className="mb-5">
              {hero.eyebrow}
            </Badge>
            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              {hero.headline}
            </h1>
            <p className="mt-5 text-body-lg text-[var(--color-slate)]">
              {hero.description}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink
                href="/contact"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Discuss Your Project
              </ButtonLink>
              <ButtonLink href="/services" variant="secondary" size="lg">
                Explore Our Services
              </ButtonLink>
            </div>
          </FadeIn>
        </Container>
      </Section>

      {/* Company Introduction */}
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                {introduction.eyebrow}
              </p>
              <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
                {introduction.headline}
              </h2>
              <div className="mt-5 space-y-4 text-body-md text-[var(--color-slate)]">
                {introduction.paragraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-5">
              <h3 className="text-heading-sm text-[var(--color-charcoal)]">
                How We Partner With Teams
              </h3>
              <ul className="mt-5 space-y-4">
                {introduction.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[var(--color-charcoal)]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      {/* Mission & Vision */}
      <Section surface="white" spacing="lg">
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-6 sm:p-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                {mission.label}
              </p>
              <p className="mt-3 text-heading-sm leading-relaxed text-[var(--color-charcoal)]">
                {mission.statement}
              </p>
            </div>
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-6 text-white sm:p-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-on-dark)]">
                {vision.label}
              </p>
              <p className="mt-3 text-heading-sm leading-relaxed text-white">
                {vision.statement}
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* What ARRRY Builds (from canonical service registry) */}
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                What ARRRY Builds
              </p>
              <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
                Ten integrated software capabilities
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
            >
              <span>View Full Service Directory</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {serviceCategories.map((service) => (
              <Link
                key={service.slug}
                href={service.route}
                className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-4 transition-colors hover:border-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold text-[var(--color-primary)]">
                    {service.id}
                  </span>
                  <h3 className="mt-2 text-sm font-medium text-[var(--color-charcoal)] group-hover:text-[var(--color-primary)]">
                    {service.title}
                  </h3>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-slate)] group-hover:text-[var(--color-primary)]">
                  <span>Explore</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* Working Principles */}
      <Section surface="white" spacing="lg">
        <Container>
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Working Principles
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              How we approach every engagement
            </h2>
          </div>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p) => (
              <StaggerItem
                key={p.number}
                className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5"
              >
                <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {p.number}
                </span>
                <h3 className="mt-3 text-base font-medium text-[var(--color-charcoal)]">
                  {p.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-slate)]">
                  {p.description}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </Section>

      {/* End-to-End Delivery Visual */}
      <AboutDeliveryVisual />

      {/* Brand Identity & Disambiguation */}
      <BrandIdentitySection />

      {/* Final CTA */}
      <Section
        surface="charcoal-deep"
        spacing="lg"
        className="border-t border-[var(--color-border-dark)]"
      >
        <Container size="narrow" className="text-center">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary-on-dark)]">
            Work With ARRRY
          </p>
          <h2 className="mt-3 text-display-md text-white">
            Ready to Discuss What You&apos;re Building?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-body-lg text-[var(--color-muted-on-dark)]">
            Share your goals, product stage, and technical questions. We will
            help map the right path forward.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink
              href="/contact"
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Discuss Your Project
            </ButtonLink>
            <ButtonLink
              href="/process"
              variant="outline"
              size="lg"
              className="border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white hover:border-[var(--color-primary-on-dark)] hover:bg-[var(--color-charcoal)] hover:text-[var(--color-primary-on-dark)]"
            >
              See How We Work
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </main>
  );
}
