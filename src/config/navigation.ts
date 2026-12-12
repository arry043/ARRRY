import type { NavItem } from '@/components/layout/Navigation';
import { serviceCategories } from '@/config/services';

export const primaryNavItems: NavItem[] = [
  {
    label: 'Services',
    href: '/services',
    children: serviceCategories.slice(0, 6).map((service) => ({
      label: service.title,
      description: service.shortDescription,
      href: `/services/${service.slug}`,
    })),
  },
  { label: 'Work', href: '/work' },
  { label: 'Process', href: '/process' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog' },
];

export const legalRoutes = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
] as const;
