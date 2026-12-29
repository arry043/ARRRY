import { serviceCategories } from '@/config/services';
import { getPublishedProjects } from '@/content/projects';
import { getPublishedArticles } from '@/lib/content/blog-queries';

export interface RelatedContentOption {
  slug: string;
  title: string;
  type: 'blog' | 'project' | 'service';
  subtitle: string;
}

export function getAvailableRelatedContentOptions(): {
  blogs: RelatedContentOption[];
  projects: RelatedContentOption[];
  services: RelatedContentOption[];
} {
  const blogs = getPublishedArticles().map((a) => ({
    slug: a.slug,
    title: a.title,
    type: 'blog' as const,
    subtitle: `${a.readingTimeMinutes} min read`,
  }));

  const projects = getPublishedProjects().map((p) => ({
    slug: p.slug,
    title: p.title,
    type: 'project' as const,
    subtitle: p.subtitle,
  }));

  const services = serviceCategories.map((s) => ({
    slug: s.slug,
    title: s.title,
    type: 'service' as const,
    subtitle: s.route,
  }));

  return { blogs, projects, services };
}
