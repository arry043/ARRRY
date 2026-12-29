import { describe, expect, it } from 'vitest';
import { footerNavigation, primaryNavLinks } from '@/config/navigation';
import { serviceCategories } from '@/config/services';
import { isRouteActive } from '@/lib/navigation';

describe('Navigation config & active route matching', () => {
  it('activates exact and nested routes without partial prefix collisions', () => {
    expect(isRouteActive('/', '/')).toBe(true);
    expect(isRouteActive('/services', '/')).toBe(false);

    expect(isRouteActive('/work', '/work')).toBe(true);
    expect(isRouteActive('/work/fintech-platform', '/work')).toBe(true);
    expect(isRouteActive('/workshop', '/work')).toBe(false);

    expect(isRouteActive('/services/ai-machine-learning', '/services')).toBe(true);
    expect(
      isRouteActive('/services/ai-machine-learning', '/services/ai-machine-learning'),
    ).toBe(true);
    expect(
      isRouteActive('/services/web-development', '/services/ai-machine-learning'),
    ).toBe(false);
  });

  it('includes all 6 primary navigation items and all 10 services in footer', () => {
    expect(primaryNavLinks.map((i) => i.label)).toEqual([
      'Services',
      'Work',
      'About',
      'Process',
      'Blog',
      'Resources',
    ]);
    expect(footerNavigation.services).toHaveLength(serviceCategories.length);
  });
});
