import type { BlogCategoryId } from '@/lib/content/blog-schema';

export interface RelatedServiceLink {
  slug: string;
  label: string;
  href: string;
}

/**
 * Single source of truth for article-cluster -> service-page internal links.
 * Every published category resolves to the matching commercial service page,
 * and service pages use the reverse lookup to link back to their articles.
 */
const relatedServiceByCategory: Record<BlogCategoryId, RelatedServiceLink> = {
  'artificial-intelligence': {
    slug: 'ai-ml-solutions',
    label: 'AI & ML Solutions',
    href: '/services/ai-ml-solutions',
  },
  'web-development': {
    slug: 'web-development',
    label: 'Web Development',
    href: '/services/web-development',
  },
  'mobile-development': {
    slug: 'mobile-app-development',
    label: 'Mobile App Development',
    href: '/services/mobile-app-development',
  },
  'software-engineering': {
    slug: 'custom-software-development',
    label: 'Custom Software Development',
    href: '/services/custom-software-development',
  },
  'ui-ux-design': {
    slug: 'ui-ux-design',
    label: 'UI/UX Design',
    href: '/services/ui-ux-design',
  },
  'cloud-devops': {
    slug: 'cloud-devops',
    label: 'Cloud & DevOps',
    href: '/services/cloud-devops',
  },
  automation: {
    slug: 'business-automation',
    label: 'Business Automation',
    href: '/services/business-automation',
  },
  'technology-insights': {
    slug: 'custom-software-development',
    label: 'Custom Software Development',
    href: '/services/custom-software-development',
  },
};

export function getRelatedServiceForCategory(
  categoryId: BlogCategoryId,
): RelatedServiceLink {
  return relatedServiceByCategory[categoryId];
}

export function getCategoriesForService(serviceSlug: string): BlogCategoryId[] {
  return (Object.keys(relatedServiceByCategory) as BlogCategoryId[]).filter(
    (categoryId) => relatedServiceByCategory[categoryId].slug === serviceSlug,
  );
}
