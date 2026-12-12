import { describe, expect, it } from 'vitest';
import { getServiceBySlug, serviceCategories } from '@/config/services';

describe('Service categories config', () => {
  it('defines all ten approved service categories with unique slugs', () => {
    expect(serviceCategories).toHaveLength(10);
    const slugs = new Set(serviceCategories.map((s) => s.slug));
    expect(slugs.size).toBe(10);
  });

  it('marks AI & Machine Learning as the core service', () => {
    const ai = getServiceBySlug('ai-machine-learning');
    expect(ai).toBeDefined();
    expect(ai?.isCore).toBe(true);
  });

  it('returns undefined for unknown service slugs', () => {
    expect(getServiceBySlug('non-existent-service')).toBeUndefined();
  });
});
