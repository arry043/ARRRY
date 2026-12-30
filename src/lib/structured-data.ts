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

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function createItemListJsonLd(
  items: ReadonlyArray<{ name: string; path: string; description?: string | null }>,
  baseUrl: string = siteConfig.url,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: new URL(normalizeCanonicalPath(item.path), baseUrl).toString(),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export interface ResourceJsonLdInput {
  title: string;
  slug: string;
  tagline: string | null;
  summary: string | null;
  categoryName: string;
  categorySlug: string;
  reviewBody: string | null;
  personalRecommendation: string | null;
  experienceLevel: string;
  pricingModel: string;
  startingPrice: number | null;
  pricingCurrency: string | null;
  licenseType: string | null;
  coverImageUrl: string | null;
  logoUrl: string | null;
  lastReviewedAt: string | null;
  updatedAt: string;
}

export function createResourceDetailJsonLd(
  resource: ResourceJsonLdInput,
  baseUrl: string = siteConfig.url,
) {
  const pageUrl = new URL(`/resources/${resource.slug}`, baseUrl).toString();
  const description =
    resource.summary ||
    resource.tagline ||
    `${resource.title} technical overview and details on ARRRY Resources.`;

  const hasReview =
    (resource.reviewBody && resource.reviewBody.trim().length >= 20) ||
    (resource.personalRecommendation && resource.personalRecommendation.trim().length >= 20);
  const isSoftwareCategory =
    /software|ai|developer|cloud|devops|api|database|analytics|security|productivity|design|hosting|code/i.test(
      resource.categoryName,
    ) || Boolean(resource.licenseType);

  const mainEntityType = isSoftwareCategory ? 'SoftwareApplication' : 'Product';
  const imageCandidate = resource.coverImageUrl || resource.logoUrl;

  const offer =
    resource.startingPrice !== null && resource.pricingCurrency
      ? {
          '@type': 'Offer',
          price: resource.startingPrice,
          priceCurrency: resource.pricingCurrency,
        }
      : resource.pricingModel === 'free'
        ? {
            '@type': 'Offer',
            price: 0,
            priceCurrency: 'USD',
          }
        : undefined;

  const canAttachEditorialReview =
    hasReview && resource.experienceLevel !== 'research_based';

  const mainEntity: Record<string, unknown> = {
    '@type': mainEntityType,
    '@id': `${pageUrl}#entity`,
    name: resource.title,
    description,
    url: pageUrl,
    ...(mainEntityType === 'SoftwareApplication'
      ? { applicationCategory: resource.categoryName }
      : { category: resource.categoryName }),
    ...(imageCandidate ? { image: imageCandidate } : {}),
    ...(offer ? { offers: offer } : {}),
    ...(canAttachEditorialReview
      ? {
          review: {
            '@type': 'Review',
            author: { '@id': organizationId(baseUrl) },
            ...(resource.lastReviewedAt
              ? { datePublished: resource.lastReviewedAt }
              : {}),
            reviewBody: (
              resource.personalRecommendation ||
              resource.reviewBody ||
              description
            ).slice(0, 600),
          },
        }
      : {}),
  };

  return [
    createBreadcrumbListJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Resources', path: '/resources' },
        { name: resource.categoryName, path: `/resources/category/${resource.categorySlug}` },
        { name: resource.title, path: `/resources/${resource.slug}` },
      ],
      baseUrl,
    ),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: resource.title,
      description,
      url: pageUrl,
      dateModified: resource.updatedAt,
      isPartOf: webSiteReference(baseUrl),
      mainEntity,
    },
  ];
}
