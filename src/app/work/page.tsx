import { ArrowRight } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { createCollectionPageJsonLd } from '@/lib/structured-data';
import {
  getPublishedCategories,
  getPublishedProjects,
} from '@/content/projects';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { FadeIn } from '@/components/motion';
import { WorkCategoryFilter } from '@/components/work/WorkCategoryFilter';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';

export const metadata = createPageMetadata({
  title: 'Work & Case Studies',
  description:
    'Explore software products, web applications, and engineering case studies built by ARRRY.',
  path: '/work',
});

export default function WorkPage() {
  const projects = getPublishedProjects();
  const categories = getPublishedCategories();
  const jsonLd = createCollectionPageJsonLd({
    name: 'Work & Case Studies',
    description:
      'Explore software products, web applications, and engineering case studies built by ARRRY.',
    path: '/work',
  });

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Portfolio Hero */}
      <Section
        surface="white"
        spacing="lg"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <FadeIn trigger="mount" className="max-w-3xl">
            <Badge variant="status" className="mb-5">
              PORTFOLIO &amp; CASE STUDIES
            </Badge>
            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              Turning Ideas Into Digital Products.
            </h1>
            <p className="mt-5 text-body-lg text-[var(--color-slate)]">
              ARRRY builds software products, web applications, AI-powered
              workflows, and digital experiences—engineered cleanly from
              discovery through production.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink
                href="/contact"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Start a Project
              </ButtonLink>
              <ButtonLink href="/services" variant="secondary" size="lg">
                Explore Services
              </ButtonLink>
            </div>
          </FadeIn>
        </Container>
      </Section>

      {/* Filterable Portfolio Directory */}
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <WorkCategoryFilter projects={projects} categories={categories} />
        </Container>
      </Section>
    </main>
  );
}
