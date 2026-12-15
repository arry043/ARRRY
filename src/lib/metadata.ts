import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

export interface PageMetadataOptions {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  image?: {
    url: string;
    alt?: string;
    width?: number;
    height?: number;
  };
}

export function normalizeCanonicalPath(path: string): string {
  if (!path || path === '/') return '/';
  const withLeading = path.startsWith('/') ? path : `/${path}`;
  return withLeading.replace(/\/+$/, '') || '/';
}

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path = '/',
  noIndex = false,
  type = 'website',
  publishedTime,
  modifiedTime,
  image,
  baseUrl = siteConfig.url,
}: PageMetadataOptions & { baseUrl?: string }): Metadata {
  const normalizedPath = normalizeCanonicalPath(path);
  const canonicalUrl = new URL(normalizedPath, baseUrl).toString();
  const effectiveImage = image ?? {
    url: '/assets/brand/arrry-logo.png',
    alt: `${siteConfig.name} — ${siteConfig.tagline}`,
    width: 1024,
    height: 1024,
  };
  const ogImages = [
    {
      url: new URL(effectiveImage.url, baseUrl).toString(),
      alt: effectiveImage.alt ?? title,
      ...(effectiveImage.width ? { width: effectiveImage.width } : {}),
      ...(effectiveImage.height ? { height: effectiveImage.height } : {}),
    },
  ];

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${siteConfig.name}`,
      description,
      ...(ogImages ? { images: ogImages.map((img) => img.url) } : {}),
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
