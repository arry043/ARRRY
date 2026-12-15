import { siteConfig } from '@/config/site';
import type { ProjectRecord } from '@/content/projects';
import { normalizeCanonicalPath } from '@/lib/metadata';

export interface BreadcrumbSchemaItem {
  name: string;
  path: string;
}

export function createBreadcrumbListJsonLd(
  items: readonly BreadcrumbSchemaItem[],
  baseUrl: string = siteConfig.url,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(normalizeCanonicalPath(item.path), baseUrl).toString(),
    })),
  };
}

export function createCollectionPageJsonLd(
  {
    name,
    description,
    path,
  }: {
    name: string;
    description: string;
    path: string;
  },
  baseUrl: string = siteConfig.url,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: new URL(normalizeCanonicalPath(path), baseUrl).toString(),
    isPartOf: {
      '@type': 'WebSite',
      name: siteConfig.name,
      url: baseUrl,
    },
  };
}

export function createWebPageJsonLd(
  {
    type,
    name,
    description,
    path,
  }: {
    type: 'AboutPage' | 'ContactPage';
    name: string;
    description: string;
    path: string;
  },
  baseUrl: string = siteConfig.url,
) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name,
    description,
    url: new URL(normalizeCanonicalPath(path), baseUrl).toString(),
    isPartOf: {
      '@type': 'WebSite',
      name: siteConfig.name,
      url: baseUrl,
    },
  };
}

export function createCreativeWorkJsonLd(
  project: ProjectRecord,
  baseUrl: string = siteConfig.url,
) {
  const url = new URL(`/work/${project.slug}`, baseUrl).toString();
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.seo.description,
    url,
    creator: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: baseUrl,
    },
    keywords: project.technologies.join(', '),
    ...(project.coverImage
      ? {
          image: new URL(project.coverImage.src, baseUrl).toString(),
        }
      : {}),
  };
}
