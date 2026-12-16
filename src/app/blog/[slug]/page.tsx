import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
} from '@/lib/content/blog-queries';
import { createPageMetadata } from '@/lib/metadata';
import { BlogArticleTemplate } from '@/components/blog/BlogArticleTemplate';

export const dynamicParams = false;
export const revalidate = 900;

export function generateStaticParams() {
  return getPublishedArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getPublishedArticleBySlug(slug);
  if (!article) return {};

  const hasRasterCover =
    article.coverImage && !article.coverImage.src.toLowerCase().endsWith('.svg');

  return createPageMetadata({
    title: article.seo.title,
    description: article.seo.description,
    path: `/blog/${article.slug}`,
    type: 'article',
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt ?? article.publishedAt,
    ...(hasRasterCover && article.coverImage
      ? {
          image: {
            url: article.coverImage.src,
            alt: article.coverImage.alt,
            width: article.coverImage.width,
            height: article.coverImage.height,
          },
        }
      : {}),
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getPublishedArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  return <BlogArticleTemplate article={article} />;
}
