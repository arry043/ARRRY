import { describe, expect, it } from 'vitest';
import {
  filterPublishedProjectsByCategory,
  getPublishedCategories,
  getPublishedProjectBySlug,
  getPublishedProjects,
  projectRecords,
} from '@/content/projects';

describe('Portfolio project registry (Phase 07)', () => {
  it('defines unique slugs across all project records', () => {
    const slugs = new Set(projectRecords.map((p) => p.slug));
    expect(slugs.size).toBe(projectRecords.length);
  });

  it('excludes unpublished projects from published queries and categories', () => {
    const published = getPublishedProjects();
    expect(published.length).toBeGreaterThanOrEqual(1);
    expect(published.every((p) => p.publicationStatus === 'published')).toBe(
      true,
    );
    expect(getPublishedProjectBySlug('client-portal-draft')).toBeUndefined();

    const categories = getPublishedCategories();
    expect(categories).toContain('web-applications');
    expect(categories).not.toContain('custom-software');
  });

  it('filters published projects by category and returns undefined for unknown slugs', () => {
    expect(filterPublishedProjectsByCategory('all')).toHaveLength(
      getPublishedProjects().length,
    );
    expect(filterPublishedProjectsByCategory('web-applications')).toHaveLength(
      1,
    );
    expect(filterPublishedProjectsByCategory('mobile-applications')).toHaveLength(
      0,
    );
    expect(getPublishedProjectBySlug('unknown-project')).toBeUndefined();
  });

  it('explicitly labels internal ARRRY products and includes verified metadata', () => {
    const flagship = getPublishedProjectBySlug('arrry-web-platform');
    expect(flagship).toBeDefined();
    expect(flagship?.projectType).toBe('internal');
    expect(flagship?.technologies.length).toBeGreaterThanOrEqual(4);
    expect(flagship?.seo.title.length).toBeGreaterThan(5);
  });
});
