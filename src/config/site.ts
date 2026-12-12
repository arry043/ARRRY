import { brand } from '@/config/brand';
import { publicEnv } from '@/lib/env';

export const siteConfig = {
  name: brand.name,
  tagline: brand.tagline,
  positioning: brand.positioning,
  url: publicEnv.NEXT_PUBLIC_SITE_URL,
  defaultTitle: `${brand.name} — ${brand.tagline}`,
  titleTemplate: `%s | ${brand.name}`,
  description:
    'ARRRY is a software development studio delivering AI & Machine Learning, Web, Mobile, Cloud, and custom software engineering from idea to production.',
  locale: 'en_US',
  features: {
    analyticsEnabled: false,
    contactSubmissionEnabled: false,
    blogCmsEnabled: false,
  },
} as const;
