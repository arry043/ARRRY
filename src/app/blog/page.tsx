import { ArrowRight } from 'lucide-react';
import { createPageMetadata } from '@/lib/metadata';
import { createCollectionPageJsonLd } from '@/lib/structured-data';
import {
  getFeaturedArticle,
  getPublishedArticles,
  getPublishedBlogCategories,
  getPublishedBlogTags,
} from '@/lib/content/blog-queries';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { FadeIn } from '@/components/motion';
import { BlogListingClient } from '@/components/blog/BlogListingClient';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';

export const revalidate = 900;

export const metadata = createPageMetadata({
  title: 'Insights, Ideas & Engineering',
  description:
    'Practical articles from ARRRY on software development, AI systems, web architecture, product engineering, and digital transformation.',
  path: '/blog',
});

export default function BlogPage() {
  const articles = getPublishedArticles();
  const featuredArticle = getFeaturedArticle();
  const categories = getPublishedBlogCategories();
  const tags = getPublishedBlogTags();
  const jsonLd = createCollectionPageJsonLd({
    name: 'Insights, Ideas & Engineering',
    description:
      'Practical articles from ARRRY on software development, AI systems, web architecture, product engineering, and digital transformation.',
    path: '/blog',
  });

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Blog Hero */}
      <Section
        surface="white"
        spacing="lg"
        className="border-b border-[var(--color-border)]"
      >
        <Container>
          <FadeIn trigger="mount" className="max-w-3xl">
            <Badge variant="status" className="mb-5">
              INSIGHTS &amp; ENGINEERING
            </Badge>
            <h1 className="text-display-xl text-[var(--color-charcoal)]">
              Insights, Ideas &amp; Engineering.
            </h1>
            <p className="mt-5 text-body-lg text-[var(--color-slate)]">
              ARRRY publishes practical articles on software development, AI
              engineering, web architecture, product design, and digital
              transformation.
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

      {/* Filterable Articles Directory */}
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <BlogListingClient
            articles={articles}
            featuredArticle={featuredArticle}
            categories={categories}
            tags={tags}
          />
        </Container>
      </Section>
    </main>
  );
}
