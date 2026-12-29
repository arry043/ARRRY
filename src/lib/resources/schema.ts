import { z } from 'zod';

export const RESERVED_RESOURCE_SLUGS = [
  'category',
  'collections',
  'admin',
  'api',
  'auth',
  'go',
  'disclosure',
  'new',
  'edit',
  'preview',
] as const;

export const APPROVED_CATEGORY_ICONS = [
  'Cloud',
  'Sparkles',
  'Terminal',
  'Database',
  'Globe',
  'Palette',
  'CheckSquare',
  'Video',
  'BookOpen',
  'Cpu',
  'Gift',
  'Layers',
  'Code2',
  'Shield',
  'Zap',
  'Box',
] as const;

export const RESOURCE_STATUSES = ['draft', 'scheduled', 'published', 'archived'] as const;
export const EXPERIENCE_LEVELS = [
  'personally_used',
  'production_tested',
  'currently_exploring',
  'research_based',
  'arrry_product',
] as const;
export const PRICING_MODELS = ['free', 'freemium', 'paid', 'custom'] as const;
export const BILLING_INTERVALS = [
  'one_time',
  'monthly',
  'yearly',
  'usage_based',
  'custom',
] as const;

export const EXPERIENCE_LABELS: Record<(typeof EXPERIENCE_LEVELS)[number], string> = {
  personally_used: 'Personally Used',
  production_tested: 'Production Tested',
  currently_exploring: 'Currently Exploring',
  research_based: 'Research Based',
  arrry_product: 'ARRRY Product',
};

export const EXPERIENCE_DESCRIPTIONS: Record<(typeof EXPERIENCE_LEVELS)[number], string> = {
  personally_used: 'Owner has personally used this product.',
  production_tested: 'Used in a real deployed ARRRY or client project.',
  currently_exploring: 'Currently being evaluated in active workflows.',
  research_based: 'Recommendation is based on technical research and evaluation.',
  arrry_product: 'Software, template, or tool created by ARRRY.',
};

export const PRICING_LABELS: Record<(typeof PRICING_MODELS)[number], string> = {
  free: 'Free',
  freemium: 'Freemium',
  paid: 'Paid',
  custom: 'Custom Pricing',
};

export const BILLING_INTERVAL_LABELS: Record<(typeof BILLING_INTERVALS)[number], string> = {
  one_time: 'One-time',
  monthly: 'Per month',
  yearly: 'Per year',
  usage_based: 'Usage-based',
  custom: 'Custom',
};

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export const resourceSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Slug must be at least 2 characters.')
  .max(120, 'Slug must be 120 characters or fewer.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens.')
  .refine(
    (s) => !(RESERVED_RESOURCE_SLUGS as readonly string[]).includes(s),
    'This slug is reserved by the application.',
  );

export const categorySlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Slug must be at least 2 characters.')
  .max(80, 'Slug must be 80 characters or fewer.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens.');

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, 'Name must be 2–80 characters.').max(80),
  slug: categorySlugSchema,
  description: z.string().trim().max(320, 'Description must be 320 characters or fewer.').default(''),
  icon: z.enum(APPROVED_CATEGORY_ICONS).default('Box'),
  sort_order: z.coerce.number().int().min(0).max(9999).default(100),
  is_active: z.boolean().default(true),
});

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

const slugArraySchema = z
  .array(z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/))
  .max(20)
  .default([])
  .transform((arr) => Array.from(new Set(arr)));

const stringListSchema = z
  .array(z.string().trim().min(1).max(300))
  .max(25)
  .default([]);

export const resourceMutationSchema = z
  .object({
    title: z.string().trim().min(2, 'Title must be 2–160 characters.').max(160),
    slug: resourceSlugSchema,
    tagline: optionalTrimmed(200),
    summary: optionalTrimmed(500),
    category_id: z.string().uuid('Select a valid category.'),
    review_body: optionalTrimmed(25000),
    personal_recommendation: optionalTrimmed(2000),
    best_for: stringListSchema,
    think_twice_if: stringListSchema,
    pros: stringListSchema,
    cons: stringListSchema,
    key_features: stringListSchema,
    practical_use_cases: stringListSchema,
    experience_level: z.enum(EXPERIENCE_LEVELS).default('currently_exploring'),
    experience_note: optionalTrimmed(500),
    pricing_model: z.enum(PRICING_MODELS).default('freemium'),
    license_type: optionalTrimmed(60),
    pricing_note: optionalTrimmed(240),
    starting_price: z
      .union([z.coerce.number().min(0, 'Price cannot be negative.'), z.literal(''), z.null()])
      .optional()
      .transform((v) => (v === '' || v === undefined || v === null ? null : Number(v))),
    pricing_currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, 'Use a 3-letter ISO currency code (e.g. INR, USD).')
      .optional()
      .nullable()
      .or(z.literal(''))
      .transform((v) => (v && v.length === 3 ? v : null)),
    billing_interval: z
      .enum(BILLING_INTERVALS)
      .optional()
      .nullable()
      .or(z.literal(''))
      .transform((v) => (v ? v : null)),
    pricing_checked_at: z.string().datetime({ offset: true }).optional().nullable(),
    last_reviewed_at: z.string().datetime({ offset: true }).optional().nullable(),
    logo_path: optionalTrimmed(400),
    logo_alt: optionalTrimmed(200),
    cover_image_path: optionalTrimmed(400),
    cover_image_alt: optionalTrimmed(200),
    status: z.enum(RESOURCE_STATUSES).default('draft'),
    published_at: z.string().datetime({ offset: true }).optional().nullable(),
    is_featured: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(9999).default(100),
    related_blog_slugs: slugArraySchema,
    related_project_slugs: slugArraySchema,
    related_service_slugs: slugArraySchema,
    seo_title: optionalTrimmed(160),
    seo_description: optionalTrimmed(320),
    expected_updated_at: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      (data.starting_price !== null && !data.pricing_currency) ||
      (data.starting_price === null && data.pricing_currency !== null)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['pricing_currency'],
        message: 'Provide both starting price and currency, or leave both empty.',
      });
    }

    if (data.logo_path && (!data.logo_alt || data.logo_alt.length < 3)) {
      ctx.addIssue({
        code: 'custom',
        path: ['logo_alt'],
        message: 'Alternative text (at least 3 characters) is required when a logo is uploaded.',
      });
    }

    if (data.cover_image_path && (!data.cover_image_alt || data.cover_image_alt.length < 3)) {
      ctx.addIssue({
        code: 'custom',
        path: ['cover_image_alt'],
        message: 'Alternative text (at least 3 characters) is required when a cover image is uploaded.',
      });
    }

    if (data.status === 'published' || data.status === 'scheduled') {
      if (!data.published_at) {
        ctx.addIssue({
          code: 'custom',
          path: ['published_at'],
          message: 'Publication date/time is required for published or scheduled resources.',
        });
      }
      if (!data.tagline || data.tagline.length < 3) {
        ctx.addIssue({
          code: 'custom',
          path: ['tagline'],
          message: 'Tagline (at least 3 characters) is required before publishing.',
        });
      }
      if (!data.summary || data.summary.length < 10) {
        ctx.addIssue({
          code: 'custom',
          path: ['summary'],
          message: 'Summary (at least 10 characters) is required before publishing.',
        });
      }
    }

    if (data.status === 'scheduled' && data.published_at) {
      if (Date.parse(data.published_at) <= Date.now()) {
        ctx.addIssue({
          code: 'custom',
          path: ['published_at'],
          message: 'Scheduled publication time must be in the future.',
        });
      }
    }
  });

export type ResourceMutationInput = z.infer<typeof resourceMutationSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;

/** Converts an `Asia/Kolkata` datetime-local string (`YYYY-MM-DDTHH:mm`) to UTC ISO string. */
export function istLocalInputToUtcIso(istValue: string): string | null {
  const trimmed = istValue.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match;
  // IST is UTC+05:30 (fixed offset, no DST)
  const utcMs = Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm)) - 330 * 60_000;
  return new Date(utcMs).toISOString();
}

/** Converts a UTC ISO string to `YYYY-MM-DDTHH:mm` in `Asia/Kolkata` for datetime-local inputs. */
export function utcIsoToIstLocalInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}`;
}
