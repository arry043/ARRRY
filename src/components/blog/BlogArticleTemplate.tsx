import Link from 'next/link';
import { ArrowLeft, ArrowRight, Calendar, ChevronRight, Clock } from 'lucide-react';
import { RelatedResourcesSection } from '@/components/resources/RelatedResourcesSection';
import {
  blogCategoryRegistry,
  blogTagLabels,
  type BlogArticle,
} from '@/lib/content/blog-schema';
import {
  formatBlogDate,
  getAdjacentArticles,
  getArticleHeadings,
  getBlogArticleStructuredData,
  getRelatedArticles,
} from '@/lib/content/blog-queries';
import { getRelatedServiceForCategory } from '@/lib/content/blog-service-links';
import { siteConfig } from '@/config/site';
import { createBreadcrumbListJsonLd } from '@/lib/structured-data';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { FadeIn } from '@/components/motion';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { BlogArticleCard } from './BlogArticleCard';
import { BlogContentRenderer } from './BlogContentRenderer';
import { BlogCoverVisual } from './BlogCoverVisual';
import { BlogShareActions } from './BlogShareActions';

export function BlogArticleTemplate({ article }: { article: BlogArticle }) {
  const category = blogCategoryRegistry[article.category];
  const relatedService = getRelatedServiceForCategory(article.category);
  const headings = getArticleHeadings(article);
  const related = getRelatedArticles(article, 3);
  const { previous, next } = getAdjacentArticles(article.slug);
  const canonicalUrl = new URL(`/blog/${article.slug}`, siteConfig.url).toString();
  const structuredData = getBlogArticleStructuredData(article);
  const breadcrumbJsonLd = createBreadcrumbListJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: article.title, path: `/blog/${article.slug}` },
  ]);

  return (
    <main className="bg-white text-[var(--color-charcoal)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([structuredData, breadcrumbJsonLd]),
        }}
      />

      {/* Article Header */}
      <Section
        surface="white"
        spacing="md"
        className="border-b border-[var(--color-border)]"
      >
        <Container className="max-w-4xl">
          <FadeIn trigger="mount">
            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--color-slate)]">
                <li>
                  <Link
                    href="/"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Blog
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--color-muted)]" />
                </li>
                <li aria-current="page" className="truncate font-medium text-[var(--color-charcoal)]">
                  {category.label}
                </li>
              </ol>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{category.label}</Badge>
              {article.tags.map((tagId) => (
                <Badge key={tagId} variant="neutral">
                  {blogTagLabels[tagId]}
                </Badge>
              ))}
            </div>

            <h1 className="mt-4 text-display-md text-[var(--color-charcoal)] sm:text-display-xl">
              {article.title}
            </h1>

            <p className="mt-4 text-body-lg text-[var(--color-slate)]">
              {article.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--color-border)] pt-5 text-sm text-[var(--color-slate)]">
              <div>
                <span className="font-medium text-[var(--color-charcoal)]">
                  {article.author.name}
                </span>
                <span className="text-[var(--color-muted)]">
                  {' '}
                  · {article.author.role}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5">
                <Calendar
                  className="h-4 w-4 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <time dateTime={article.publishedAt}>
                  {formatBlogDate(article.publishedAt)}
                </time>
              </span>

              {article.updatedAt && (
                <span className="text-xs text-[var(--color-muted)]">
                  Updated{' '}
                  <time dateTime={article.updatedAt}>
                    {formatBlogDate(article.updatedAt)}
                  </time>
                </span>
              )}

              <span className="inline-flex items-center gap-1.5">
                <Clock
                  className="h-4 w-4 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <span>{article.readingTimeMinutes} min read</span>
              </span>
            </div>
          </FadeIn>
        </Container>
      </Section>

      {/* Cover & Body */}
      <Section surface="white" spacing="lg">
        <Container className={headings.length > 0 ? 'max-w-5xl' : 'max-w-3xl'}>
          <figure className="mb-10">
            <BlogCoverVisual
              coverImage={article.coverImage}
              category={article.category}
              title={article.title}
              priority
              className="max-h-[440px]"
            />
            {article.coverImage?.caption && (
              <figcaption className="mt-2.5 text-center text-xs text-[var(--color-muted)]">
                {article.coverImage.caption}
              </figcaption>
            )}
          </figure>

          <div
            className={
              headings.length > 0
                ? 'grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start'
                : ''
            }
          >
            {/* Main Article Content */}
            <article className="min-w-0 space-y-10">
              <BlogContentRenderer blocks={article.content} />

              <BlogShareActions
                title={article.title}
                canonicalUrl={canonicalUrl}
              />

              {/* Previous / Next Navigation */}
              {(previous || next) && (
                <nav
                  aria-label="Adjacent articles"
                  className="grid gap-4 border-t border-[var(--color-border)] pt-8 sm:grid-cols-2"
                >
                  <div>
                    {previous && (
                      <Link
                        href={`/blog/${previous.slug}`}
                        className="group flex h-full flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-4 transition-colors hover:border-[var(--color-primary)]"
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] group-hover:text-[var(--color-primary)]">
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          Previous Article
                        </span>
                        <span className="mt-2 text-sm font-medium text-[var(--color-charcoal)] group-hover:text-[var(--color-primary)]">
                          {previous.title}
                        </span>
                      </Link>
                    )}
                  </div>

                  <div>
                    {next && (
                      <Link
                        href={`/blog/${next.slug}`}
                        className="group flex h-full flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-4 text-right transition-colors hover:border-[var(--color-primary)]"
                      >
                        <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-[var(--color-muted)] group-hover:text-[var(--color-primary)]">
                          Next Article
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="mt-2 text-sm font-medium text-[var(--color-charcoal)] group-hover:text-[var(--color-primary)]">
                          {next.title}
                        </span>
                      </Link>
                    )}
                  </div>
                </nav>
              )}
            </article>

            {/* Table of Contents */}
            {headings.length > 0 && (
              <aside className="lg:sticky lg:top-24">
                <nav
                  aria-label="Table of contents"
                  className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4"
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted)]">
                    On this page
                  </p>
                  <ul className="mt-3 space-y-2 border-l border-[var(--color-border)] pl-3">
                    {headings.map((heading) => (
                      <li
                        key={heading.id}
                        className={heading.level === 3 ? 'pl-3' : ''}
                      >
                        <a
                          href={`#${heading.id}`}
                          className="block text-xs leading-relaxed text-[var(--color-slate)] transition-colors hover:text-[var(--color-primary)]"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </aside>
            )}
          </div>
        </Container>
      </Section>

      {/* Related Articles */}
      {related.length > 0 && (
        <Section surface="soft" spacing="lg" bordered>
          <Container>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <Badge variant="status">Keep Reading</Badge>
                <h2 className="mt-3 text-heading-md text-[var(--color-charcoal)]">
                  Related Engineering Articles
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
              >
                <span>All Articles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BlogArticleCard key={item.id} article={item} />
              ))}
            </div>
          </Container>
        </Section>
      )}

      <RelatedResourcesSection
        contentType="blog"
        slug={article.slug}
        heading="Tools for this workflow"
        subheading="Resources and platforms referenced alongside this engineering guide."
      />

      {/* Final CTA */}
      <Section
        surface="charcoal-deep"
        spacing="lg"
        className="relative overflow-hidden border-t border-[var(--color-border-dark)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, rgba(0, 120, 98, 0.22), transparent 55%)',
          }}
        />
        <Container className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="text-display-md text-white">
              Have a software architecture or AI product in mind?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--color-muted-on-dark)]">
              Discuss your product goals, technical constraints, and delivery
              timeline with ARRRY.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink
              href="/contact"
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Start Your Project
            </ButtonLink>
            <ButtonLink
              href={relatedService.href}
              variant="outline"
              size="lg"
              className="border-[var(--color-border-dark)] bg-[var(--color-charcoal)] text-white hover:border-[var(--color-primary-on-dark)] hover:bg-[var(--color-charcoal)] hover:text-[var(--color-primary-on-dark)]"
            >
              Explore{' '} {relatedService.label}
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </main>
  );
}
