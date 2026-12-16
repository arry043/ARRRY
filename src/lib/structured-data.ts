import { siteConfig } from '@/config/site';
import type { ProjectRecord } from '@/content/projects';
import { normalizeCanonicalPath } from '@/lib/metadata';

/** Stable entity identifier shared by every schema graph on the site. */
export function organizationId(baseUrl: string = siteConfig.url): string {
  return new URL('/#organization', baseUrl).toString();
}

export function createOrganizationJsonLd(baseUrl: string = siteConfig.url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': organizationId(baseUrl),
    name: siteConfig.name,
    alternateName: ['Arry'],
    url: baseUrl,
    description: siteConfig.description,
    disambiguatingDescription: 'ARRRY (spelled A-R-R-R-Y) is a software development studio at arrry.in, not the programming term array. The name is sometimes written Arry with two Rs.',
    slogan: siteConfig.tagline,
    logo: new URL('/assets/brand/arrry-logo.png', baseUrl).toString(),
    sameAs: [...siteConfig.sameAs],
    knowsAbout: [
      'AI and machine learning solutions',
      'Web application development',
      'Mobile app development',
      'Custom software development',
      'Cloud and DevOps',
      'UI/UX design',
      'Cybersecurity',
      'Business automation',
    ],
  };
}

export function createWebSiteJsonLd(baseUrl: string = siteConfig.url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': new URL('/#website', baseUrl).toString(),
    name: siteConfig.name,
    alternateName: ['Arry'],
    url: baseUrl,
    publisher: { '@id': organizationId(baseUrl) },
    inLanguage: 'en',
  };
}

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

function webSiteReference(baseUrl: string) {
  return {
    '@type': 'WebSite',
    '@id': new URL('/#website', baseUrl).toString(),
    name: siteConfig.name,
    url: baseUrl,
    publisher: { '@id': organizationId(baseUrl) },
  };
}

export function createCollectionPageJsonLd(
  { name, description, path }: { name: string; description: string; path: string },
  baseUrl: string = siteConfig.url,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: new URL(normalizeCanonicalPath(path), baseUrl).toString(),
    isPartOf: webSiteReference(baseUrl),
  };
}

export function createWebPageJsonLd(
  {
    type,
    name,
    description,
    path,
  }: {
    type: 'WebPage' | 'AboutPage' | 'ContactPage';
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
    isPartOf: webSiteReference(baseUrl),
    about: { '@id': organizationId(baseUrl) },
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
    '@id': `${url}#creativework`,
    name: project.title,
    description: project.seo.description,
    url,
    creator: {
      '@type': 'Organization',
      '@id': organizationId(baseUrl),
      name: siteConfig.name,
      url: baseUrl,
      sameAs: [...siteConfig.sameAs],
    },
    keywords: project.technologies.join(', '),
    ...(project.coverImage
      ? { image: new URL(project.coverImage.src, baseUrl).toString() }
      : {}),
  };
}
