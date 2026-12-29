import { serviceCategories } from '@/config/services';

export interface PrimaryNavLink {
  label: string;
  href: string;
  hasMegaMenu?: boolean;
}

export const primaryNavLinks: readonly PrimaryNavLink[] = [
  { label: 'Services', href: '/services', hasMegaMenu: true },
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Process', href: '/process' },
  { label: 'Blog', href: '/blog' },
  { label: 'Resources', href: '/resources' },
] as const;

export const ctaLinks = {
  primary: {
    label: "Let's Talk",
    href: '/contact',
  },
  secondary: {
    label: 'Explore Services',
    href: '/services',
  },
} as const;

export const footerNavigation = {
  company: [
    { label: 'About', href: '/about' },
    { label: 'Process', href: '/process' },
    { label: 'Contact', href: '/contact' },
  ],
  explore: [
    { label: 'Work', href: '/work' },
    { label: 'Blog', href: '/blog' },
    { label: 'Resources', href: '/resources' },
    { label: 'All Services', href: '/services' },
  ],
  services: serviceCategories.map((service) => ({
    label: service.title,
    href: `/services/${service.slug}`,
  })),
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms-and-conditions' },
    { label: 'Affiliate Disclosure', href: '/disclosure' },
  ],
} as const;
