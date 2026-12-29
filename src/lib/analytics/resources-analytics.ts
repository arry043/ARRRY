import { z } from 'zod';

const utmValueSchema = z
  .string()
  .trim()
  .max(100)
  .regex(/^[a-zA-Z0-9._\- ]+$/, 'Use letters, numbers, dots, underscores, or hyphens.')
  .refine((v) => !v.includes('@'), 'Personal email identifiers are not permitted in UTM fields.')
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null));

export const ALLOWED_VIEW_PAGE_TYPES = [
  'listing',
  'detail',
  'category',
  'collection',
  'card_impression',
  'blog_recommendation',
  'portfolio_project',
  'related_service',
] as const;

export const ALLOWED_CTA_PLACEMENTS = [
  'directory_card',
  'featured_card',
  'resource_hero',
  'resource_footer',
  'resource_pricing',
  'blog_recommendation',
  'portfolio_project',
  'related_service',
  'related_resource',
  'primary_cta',
] as const;

export const analyticsViewPayloadSchema = z.object({
  resourceId: z.string().uuid(),
  pageType: z.enum(ALLOWED_VIEW_PAGE_TYPES),
  utmSource: utmValueSchema,
  utmMedium: utmValueSchema,
  utmCampaign: utmValueSchema,
  utmContent: utmValueSchema,
  utmTerm: utmValueSchema,
  eventId: z.string().uuid().optional(),
});

export const analyticsClickPayloadSchema = z.object({
  resourceId: z.string().uuid(),
  linkId: z.string().uuid(),
  placement: z.enum(ALLOWED_CTA_PLACEMENTS).default('primary_cta'),
  utmSource: utmValueSchema,
  utmMedium: utmValueSchema,
  utmCampaign: utmValueSchema,
  utmContent: utmValueSchema,
  utmTerm: utmValueSchema,
  eventId: z.string().uuid().optional(),
});

export function isAutomatedUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return /(bot|crawler|spider|headless|lighthouse|curl|wget|python-requests|slurp|bingpreview|playwright)/i.test(
    userAgent,
  );
}

export function isPrefetchRequest(headers: Headers): boolean {
  const purpose = (headers.get('purpose') ?? '').toLowerCase();
  const secPurpose = (headers.get('sec-purpose') ?? '').toLowerCase();
  const nextPrefetch = headers.get('next-router-prefetch');
  return (
    purpose === 'prefetch' ||
    secPurpose.includes('prefetch') ||
    nextPrefetch !== null
  );
}

export function extractReferrerHost(refererHeader: string | null | undefined): string | null {
  if (!refererHeader) return null;
  try {
    const parsed = new URL(refererHeader);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.hostname.toLowerCase().slice(0, 120);
  } catch {
    return null;
  }
}

export function calculateCtr(clicks: number, views: number): number | null {
  if (views <= 0 || clicks < 0) return null;
  return Number(((clicks / views) * 100).toFixed(2));
}

export function escapeCsvCell(raw: string | number | null | undefined): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export const CAMPAIGN_PRESETS = {
  linkedin_post: { label: 'LinkedIn Post', source: 'linkedin', medium: 'social' },
  linkedin_profile: { label: 'LinkedIn Profile', source: 'linkedin', medium: 'profile' },
  youtube_description: { label: 'YouTube Description', source: 'youtube', medium: 'video' },
  facebook_post: { label: 'Facebook Post', source: 'facebook', medium: 'social' },
  instagram_bio: { label: 'Instagram Bio', source: 'instagram', medium: 'profile' },
  newsletter: { label: 'Newsletter', source: 'newsletter', medium: 'email' },
  custom: { label: 'Custom', source: '', medium: '' },
} as const;

export function buildCampaignUrl(options: {
  baseUrl: string;
  targetPath: string;
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
}): string {
  const cleanPath = options.targetPath.startsWith('/')
    ? options.targetPath
    : `/${options.targetPath}`;
  const url = new URL(cleanPath, options.baseUrl);
  if (options.source?.trim()) url.searchParams.set('utm_source', options.source.trim());
  if (options.medium?.trim()) url.searchParams.set('utm_medium', options.medium.trim());
  if (options.campaign?.trim()) url.searchParams.set('utm_campaign', options.campaign.trim());
  if (options.content?.trim()) url.searchParams.set('utm_content', options.content.trim());
  if (options.term?.trim()) url.searchParams.set('utm_term', options.term.trim());
  return url.toString();
}
