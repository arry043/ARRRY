import Link from 'next/link';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import {
  blogCategoryRegistry,
  blogTagLabels,
  type BlogArticle,
} from '@/lib/content/blog-schema';
import { formatBlogDate } from '@/lib/content/blog-queries';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { BlogCoverVisual } from './BlogCoverVisual';

export interface BlogArticleCardProps {
  article: BlogArticle;
  featured?: boolean;
}

export function BlogArticleCard({
  article,
  featured = false,
}: BlogArticleCardProps) {
  const category = blogCategoryRegistry[article.category];
  const formattedDate = formatBlogDate(article.publishedAt);
  const href = `/blog/${article.slug}`;

  if (featured) {
    return (
      <Card
        variant="interactive"
        padding="lg"
        className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8"
      >
        <div className="lg:col-span-6">
          <Link href={href} className="block focus-visible:rounded-[var(--radius-md)]">
            <BlogCoverVisual
              coverImage={article.coverImage}
              category={article.category}
              title={article.title}
              priority
            />
          </Link>
        </div>

        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="status">Featured</Badge>
            <Badge variant="primary">{category.label}</Badge>
          </div>

          <h2 className="mt-4 text-2xl font-normal leading-snug tracking-tight text-[var(--color-charcoal)] sm:text-3xl">
            <Link
              href={href}
              className="transition-colors hover:text-[var(--color-primary)]"
            >
              {article.title}
            </Link>
          </h2>

          <p className="mt-3 text-base leading-relaxed text-[var(--color-slate)]">
            {article.excerpt}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--color-slate)]">
            <span>{article.author.name}</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[var(--color-muted)]" aria-hidden="true" />
              <time dateTime={article.publishedAt}>{formattedDate}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[var(--color-muted)]" aria-hidden="true" />
              <span>{article.readingTimeMinutes} min read</span>
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {article.tags.slice(0, 4).map((tagId) => (
              <Badge key={tagId} variant="neutral">
                {blogTagLabels[tagId]}
              </Badge>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)]"
            >
              <span>Read Featured Article</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="interactive" padding="none" className="flex h-full flex-col overflow-hidden">
      <div className="p-4 pb-0">
        <Link href={href} className="block focus-visible:rounded-[var(--radius-md)]">
          <BlogCoverVisual
            coverImage={article.coverImage}
            category={article.category}
            title={article.title}
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="primary">{category.label}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{article.readingTimeMinutes} min read</span>
            </span>
          </div>

          <CardTitle className="mt-2">
            <Link
              href={href}
              className="text-[var(--color-charcoal)] transition-colors hover:text-[var(--color-primary)]"
            >
              {article.title}
            </Link>
          </CardTitle>
          <CardDescription>{article.excerpt}</CardDescription>
        </CardHeader>

        <CardContent className="mt-auto pt-4">
          <div className="flex flex-wrap gap-1.5">
            {article.tags.slice(0, 3).map((tagId) => (
              <Badge key={tagId} variant="neutral">
                {blogTagLabels[tagId]}
              </Badge>
            ))}
          </div>
        </CardContent>

        <CardFooter className="mt-5 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-slate)]">
          <div className="flex items-center gap-2">
            <span>{article.author.name}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt}>{formattedDate}</time>
          </div>

          <Link
            href={href}
            className="inline-flex items-center gap-1 font-medium text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)]"
            aria-label={`Read article: ${article.title}`}
          >
            <span>Read</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardFooter>
      </div>
    </Card>
  );
}
