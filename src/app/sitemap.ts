import type { MetadataRoute } from 'next';
import { serviceCategories } from '@/config/services';
import { siteConfig } from '@/config/site';
import { getPublishedArticles } from '@/lib/content/blog-queries';
import { getPublishedProjects } from '@/content/projects';

export const revalidate = 900;

const staticPaths = [
  '/',
  '/services',
  '/work',
  '/about',
  '/process',
  '/contact',
  '/blog',
  '/privacy-policy',
  '/terms-and-conditions',
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: new URL(path, baseUrl).toString(),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));

  const serviceEntries: MetadataRoute.Sitemap = serviceCategories.map((service) => ({
    url: new URL(`/services/${service.slug}`, baseUrl).toString(),
    changeFrequency: 'monthly',
    priority: service.isCore ? 0.9 : 0.8,
  }));

  const projectEntries: MetadataRoute.Sitemap = getPublishedProjects().map(
    (project) => ({
      url: new URL(`/work/${project.slug}`, baseUrl).toString(),
      changeFrequency: 'monthly',
      priority: 0.75,
    }),
  );

  const blogEntries: MetadataRoute.Sitemap = getPublishedArticles().map(
    (article) => ({
      url: new URL(`/blog/${article.slug}`, baseUrl).toString(),
      lastModified: new Date(article.updatedAt ?? article.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.75,
    }),
  );

  return [...staticEntries, ...serviceEntries, ...projectEntries, ...blogEntries];
}
