import { getPublishedArticles } from '@/lib/content/blog-queries';
import { getCategoriesForService } from '@/lib/content/blog-service-links';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Badge } from '@/components/ui/Badge';
import { BlogArticleCard } from '@/components/blog/BlogArticleCard';

/**
 * Reverse internal linking: each service page links to the published
 * articles in its matching category cluster (SEO Phase B).
 */
export function ServiceRelatedArticles({
  serviceSlug,
  serviceTitle,
}: {
  serviceSlug: string;
  serviceTitle: string;
}) {
  const categories = getCategoriesForService(serviceSlug);
  const articles = getPublishedArticles()
    .filter((article) => categories.includes(article.category))
    .slice(0, 3);

  if (articles.length === 0) {
    return null;
  }

  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container>
        <Badge variant="status">Related Reading</Badge>
        <h2 className="mt-3 text-heading-md text-[var(--color-charcoal)]">
          {serviceTitle} Insights From the ARRRY Blog
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <BlogArticleCard key={article.id} article={article} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
