import {
  blogCategoryRegistry,
  blogTagLabels,
  type BlogArticle,
  type BlogCategoryDefinition,
  type BlogCategoryId,
  type BlogTagId,
} from '@/lib/content/blog-schema';
import { blogArticles as coreBlogArticles } from '@/content/blog';
import { serviceBlogArticles } from '@/content/blog-service-articles';
import { siteConfig } from '@/config/site';
import { organizationId } from '@/lib/structured-data';
const blogArticles = [...coreBlogArticles, ...serviceBlogArticles];


// Register future routes at build time so ISR can publish them without a rebuild.
// Page content and metadata still use getPublishedArticleBySlug at request time.
export function getBlogRouteParams() {
  return blogArticles
    .filter(({ status }) => status === 'published' || status === 'scheduled')
    .map(({ slug }) => ({ slug }));
}

/**
 * Enforces publishing state at the content retrieval layer.
 * - `draft` and `archived` are never public.
 * - `published` and `scheduled` are public only once `publishedAt <= now`.
 */
export function isArticlePublic(
  article: BlogArticle,
  now: Date = new Date(),
): boolean {
  if (article.status === 'draft' || article.status === 'archived') {
    return false;
  }
  const publishedMs = Date.parse(article.publishedAt);
  if (Number.isNaN(publishedMs)) {
    return false;
  }
  return publishedMs <= now.getTime();
}

export function getPublishedArticles(
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): readonly BlogArticle[] {
  return articles
    .filter((article) => isArticlePublic(article, now))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export function getPublishedArticleBySlug(
  slug: string,
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): BlogArticle | undefined {
  return getPublishedArticles(articles, now).find(
    (article) => article.slug === slug,
  );
}

export function getFeaturedArticle(
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): BlogArticle | undefined {
  const published = getPublishedArticles(articles, now);
  if (published.length === 0) return undefined;
  return published.find((article) => article.featured) ?? published[0];
}

export function getPublishedBlogCategories(
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): readonly BlogCategoryDefinition[] {
  const seen = new Set<BlogCategoryId>();
  for (const article of getPublishedArticles(articles, now)) {
    seen.add(article.category);
  }
  return Array.from(seen).map((id) => blogCategoryRegistry[id]);
}

export function getPublishedBlogTags(
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): readonly { id: BlogTagId; label: string }[] {
  const seen = new Set<BlogTagId>();
  for (const article of getPublishedArticles(articles, now)) {
    for (const tag of article.tags) {
      seen.add(tag);
    }
  }
  return Array.from(seen).map((id) => ({
    id,
    label: blogTagLabels[id],
  }));
}

export interface ArticleFilterOptions {
  category?: string | null;
  tag?: string | null;
  query?: string | null;
}

export function filterPublishedArticles(
  options: ArticleFilterOptions,
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): readonly BlogArticle[] {
  const published = getPublishedArticles(articles, now);
  const category = options.category?.trim();
  const tag = options.tag?.trim();
  const query = options.query?.trim().toLowerCase();

  return published.filter((article) => {
    if (category && category !== 'all' && article.category !== category) {
      return false;
    }
    if (tag && tag !== 'all' && !article.tags.includes(tag as BlogTagId)) {
      return false;
    }
    if (query) {
      const categoryLabel = blogCategoryRegistry[article.category].label.toLowerCase();
      const tagText = article.tags
        .map((t) => blogTagLabels[t].toLowerCase())
        .join(' ');
      const haystack = `${article.title} ${article.excerpt} ${categoryLabel} ${tagText}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function getRelatedArticles(
  current: BlogArticle,
  limit = 3,
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): readonly BlogArticle[] {
  const candidates = getPublishedArticles(articles, now).filter(
    (article) => article.slug !== current.slug,
  );

  const scored = candidates.map((candidate) => {
    let score = 0;
    if (candidate.category === current.category) {
      score += 2;
    }
    for (const tag of candidate.tags) {
      if (current.tags.includes(tag)) {
        score += 1;
      }
    }
    return { candidate, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return Date.parse(b.candidate.publishedAt) - Date.parse(a.candidate.publishedAt);
  });

  return scored.slice(0, limit).map((item) => item.candidate);
}

export function getAdjacentArticles(
  slug: string,
  articles: readonly BlogArticle[] = blogArticles,
  now: Date = new Date(),
): { previous: BlogArticle | null; next: BlogArticle | null } {
  const published = getPublishedArticles(articles, now);
  const index = published.findIndex((article) => article.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: index + 1 < published.length ? published[index + 1] : null,
    next: index - 1 >= 0 ? published[index - 1] : null,
  };
}

export interface ArticleHeadingItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export function getArticleHeadings(
  article: BlogArticle,
): readonly ArticleHeadingItem[] {
  return article.content
    .filter(
      (block): block is Extract<BlogArticle['content'][number], { type: 'heading' }> =>
        block.type === 'heading',
    )
    .map((heading) => ({
      id: heading.id,
      text: heading.text,
      level: heading.level,
    }));
}

export function formatBlogDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function getBlogArticleStructuredData(article: BlogArticle) {
  const canonicalUrl = new URL(`/blog/${article.slug}`, siteConfig.url).toString();
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.seo.description,
    url: canonicalUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: {
      '@type': 'Organization',
      '@id': organizationId(),
      name: article.author.name,
      url: siteConfig.url,
    },
    publisher: {
      '@type': 'Organization',
      '@id': organizationId(),
      name: siteConfig.name,
      url: siteConfig.url,
      logo: {
        '@type': 'ImageObject',
        url: new URL('/assets/brand/arrry-logo.png', siteConfig.url).toString(),
      },
    },
    articleSection: blogCategoryRegistry[article.category].label,
    keywords: article.tags.map((tag) => blogTagLabels[tag]).join(', '),
    ...(article.coverImage
      ? {
          image: new URL(article.coverImage.src, siteConfig.url).toString(),
        }
      : {}),
  };
}
