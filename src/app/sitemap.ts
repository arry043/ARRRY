import type { MetadataRoute } from 'next';
import { serviceCategories } from '@/config/services';
import { siteConfig } from '@/config/site';
import { getPublishedArticles } from '@/lib/content/blog-queries';
import { getPublishedProjects } from '@/content/projects';
import { logger } from '@/lib/logger';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';

const staticPaths = [
  '/',
  '/services',
  '/work',
  '/about',
  '/process',
  '/contact',
  '/blog',
  '/disclosure',
  '/privacy-policy',
  '/terms-and-conditions',
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const resourceEntries: MetadataRoute.Sitemap = [];
  const features = getResourcesFeatureConfig();

  if (features.resourcesEnabled) {
    try {
      const supabase = createPublicSupabaseClient();
      if (supabase) {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Sitemap Supabase timeout')), 3000),
        );

        const [catsRes, resourcesRes] = await Promise.race([
          Promise.all([
            supabase
              .from('public_resource_categories')
              .select('id, slug')
              .order('sort_order', { ascending: true }),
            supabase
              .from('public_resources')
              .select('slug, category_id, updated_at, published_at')
              .order('published_at', { ascending: false })
              .limit(1000),
          ]),
          timeoutPromise,
        ]);

        if (!resourcesRes.error) {
          resourceEntries.push({
            url: new URL('/resources', baseUrl).toString(),
            changeFrequency: 'daily',
            priority: 0.85,
          });

          const activeCategoryIds = new Set(
            (resourcesRes.data ?? [])
              .map((r) => r.category_id)
              .filter((id): id is string => Boolean(id)),
          );

          for (const cat of catsRes.data ?? []) {
            if (cat.slug && cat.id && activeCategoryIds.has(cat.id)) {
              resourceEntries.push({
                url: new URL(`/resources/category/${cat.slug}`, baseUrl).toString(),
                changeFrequency: 'weekly',
                priority: 0.75,
              });
            }
          }

          for (const res of resourcesRes.data ?? []) {
            if (!res.slug) continue;
            const modDate = res.updated_at || res.published_at;
            resourceEntries.push({
              url: new URL(`/resources/${res.slug}`, baseUrl).toString(),
              ...(modDate ? { lastModified: new Date(modDate) } : {}),
              changeFrequency: 'weekly',
              priority: 0.8,
            });
          }
        }
      }
    } catch (err) {
      logger.warn('Sitemap resources query skipped cleanly', {
        error: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  return [
    ...staticEntries,
    ...serviceEntries,
    ...projectEntries,
    ...blogEntries,
    ...resourceEntries,
  ];
}
