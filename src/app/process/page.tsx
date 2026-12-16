import { ArrowRight } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import {
  createBreadcrumbListJsonLd,
  createWebPageJsonLd,
} from '@/lib/structured-data';
import {
  processCollaborationPoints,
  processStages,
} from '@/content/process';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { FadeIn } from '@/components/motion';
import { InteractiveProcessTimeline } from '@/components/process/InteractiveProcessTimeline';
import { ProcessFAQ } from '@/components/process/ProcessFAQ';
import { ProcessStageCard } from '@/components/process/ProcessStageCard';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';

export const metadata = createPageMetadata({
  title: 'How We Work — Development Process',
  description:
    'Explore ARRRY’s eight-stage software development process from Discovery and Requirement Analysis through Design, Engineering, QA, Deployment, and Maintenance.',
  path: '/process',
});

export default function ProcessPage() {
  const webPageJsonLd = createWebPageJsonLd({
    type: 'WebPage',
    name: 'How We Work — Development Process',
    description:
      'Explore ARRRY’s eight-stage software development process from Discovery and Requirement Analysis through Design, Engineering, QA, Deployment, and Maintenance.',
    path: '/process',
  });
  const breadcrumbJsonLd = createBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Process', path: '/process' },
  ]);

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([webPageJsonLd, breadcrumbJsonLd]),
        }}
      />
      {/* Process Hero */}
      <Section
        surface="white"
        spacing="lg"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <FadeIn trigger="mount" className="max-w-3xl">
            <Badge variant="status" className="mb-5">
              DEVELOPMENT PROCESS
            </Badge>
            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              From First Conversation to Continuous Growth.
            </h1>
            <p className="mt-5 text-body-lg text-[var(--color-slate)]">
              ARRRY follows a structured, collaborative eight-stage software
              development lifecycle—keeping scope, design, engineering, and
              quality aligned at every step.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink
                href="/contact"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Start a Conversation
              </ButtonLink>
              <ButtonLink href="/services" variant="secondary" size="lg">
                Explore Services
              </ButtonLink>
            </div>
          </FadeIn>

          <div className="mt-10">
            <InteractiveProcessTimeline />
          </div>
        </Container>
      </Section>

      {/* Eight Development Stages */}
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <div className="max-w-2xl">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Eight-Stage Lifecycle
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              Every stage from discovery to support
            </h2>
          </div>

          <div className="mt-10 space-y-6">
            {processStages.map((stage) => (
              <ProcessStageCard key={stage.id} stage={stage} />
            ))}
          </div>
        </Container>
      </Section>

      {/* Collaboration & Flexible Engagement */}
      <Section surface="white" spacing="lg">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                Collaboration
              </p>
              <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
                Transparent communication throughout delivery
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {processCollaborationPoints.map((point) => (
                  <div
                    key={point.title}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-5"
                  >
                    <h3 className="text-base font-medium text-[var(--color-charcoal)]">
                      {point.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-slate)]">
                      {point.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-6 text-white sm:p-8 lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-on-dark)]">
                Flexible Engagement
              </p>
              <h3 className="mt-3 text-heading-md text-white">
                Sized to your project’s complexity
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--color-muted-on-dark)]">
                Focused projects—such as a marketing website or targeted AI
                integration—move swiftly through Discovery and Planning into
                build. Larger custom platforms incorporate deeper requirement
                mapping, design reviews, and coordinated specialist contributors.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[var(--color-muted-on-dark)]">
                The eight stages establish a clear, reliable lifecycle rather
                than forcing every project into rigid ceremony.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* Process FAQ */}
      <Section surface="soft" spacing="lg" bordered>
        <Container size="narrow">
          <div className="mb-8 text-center">
            <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
              Questions &amp; Answers
            </p>
            <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
              Process FAQ
            </h2>
          </div>
          <ProcessFAQ />
        </Container>
      </Section>

      {/* Final CTA */}
      <Section
        surface="charcoal-deep"
        spacing="lg"
        className="border-t border-[var(--color-border-dark)]"
      >
        <Container size="narrow" className="text-center">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary-on-dark)]">
            Next Step
          </p>
          <h2 className="mt-3 text-display-md text-white">
            Let&apos;s Build Something That Matters.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-body-lg text-[var(--color-muted-on-dark)]">
            Share your requirements or early idea and we will walk through the
            right starting stage together.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink
              href="/contact"
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Start Your Project
            </ButtonLink>
            <ButtonLink
              href="/work"
              variant="outline"
              size="lg"
              className="border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white hover:border-[var(--color-primary-on-dark)] hover:bg-[var(--color-charcoal)] hover:text-[var(--color-primary-on-dark)]"
            >
              Explore Our Work
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </main>
  );
}
