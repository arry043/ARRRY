import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { createPageMetadata } from '@/lib/metadata';
import type { PublicResourceFull } from '@/lib/resources/public-queries';

const BRAND_SUFFIX = `| ${siteConfig.name}`;

export function stripBrandSuffix(rawTitle: string): string {
  const trimmed = rawTitle.trim();
  if (trimmed.toLowerCase().endsWith(BRAND_SUFFIX.toLowerCase())) {
    return trimmed.slice(0, -BRAND_SUFFIX.length).trim();
  }
  return trimmed;
}

export function stripHtmlAndNormalize(raw: string | null | undefined, maxLen = 160): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function buildDirectoryMetadata({
  basePath,
  title,
  description,
  page = 1,
  hasFilters = false,
  ogQuery,
}: {
  basePath: string;
  title: string;
  description: string;
  page?: number;
  hasFilters?: boolean;
  ogQuery?: string;
}): Metadata {
  const cleanTitle = stripBrandSuffix(title);
  const effectivePage = Number.isFinite(page) && page > 1 ? Math.floor(page) : 1;
  const isPaginated = !hasFilters && effectivePage > 1;

  const finalTitle = isPaginated ? `${cleanTitle} — Page ${effectivePage}` : cleanTitle;
  const canonicalPath = isPaginated ? `${basePath}?page=${effectivePage}` : basePath;
  const ogUrl = ogQuery ? `/api/og/resources?${ogQuery}` : '/api/og/resources';

  return createPageMetadata({
    title: finalTitle,
    description: stripHtmlAndNormalize(description, 160),
    path: canonicalPath,
    noIndex: hasFilters,
    image: {
      url: ogUrl,
      alt: `${finalTitle} | ${siteConfig.name}`,
      width: 1200,
      height: 630,
    },
  });
}

export function hasGenuineReview(resource: Pick<PublicResourceFull, 'reviewBody' | 'personalRecommendation'>): boolean {
  return Boolean(
    (resource.reviewBody && resource.reviewBody.trim().length >= 20) ||
      (resource.personalRecommendation && resource.personalRecommendation.trim().length >= 20),
  );
}

export function buildResourceDetailMetadata(resource: PublicResourceFull): Metadata {
  const reviewed = hasGenuineReview(resource);
  const defaultTitle = reviewed
    ? `${resource.title} Review, Features & Pricing`
    : `${resource.title} — Features & Pricing`;

  const rawTitle = resource.seoTitle?.trim()
    ? stripBrandSuffix(resource.seoTitle)
    : defaultTitle;

  const rawDescription =
    resource.seoDescription?.trim() ||
    resource.summary?.trim() ||
    resource.tagline?.trim() ||
    `${resource.title} overview, pricing, and practical notes in ARRRY Resources.`;

  return createPageMetadata({
    title: stripHtmlAndNormalize(rawTitle, 140) || defaultTitle,
    description: stripHtmlAndNormalize(rawDescription, 160),
    path: `/resources/${resource.slug}`,
    image: {
      url: `/api/og/resources?slug=${encodeURIComponent(resource.slug)}`,
      alt: `${resource.title} — ${resource.categoryName} | ${siteConfig.name}`,
      width: 1200,
      height: 630,
    },
  });
}
