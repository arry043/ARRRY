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
  // Only profiles verified as belonging to ARRRY. Add LinkedIn, X or
  // Instagram here once the owner confirms the exact URLs; never guess handles.
  sameAs: ['https://github.com/arry043'],
  features: {
    analyticsEnabled: false,
    contactSubmissionEnabled: false,
    blogCmsEnabled: false,
  },
} as const;
