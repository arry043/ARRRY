import { z } from 'zod';

export const AFFILIATE_PROGRAM_STATUSES = [
  'not_applied',
  'applied',
  'pending_approval',
  'approved',
  'active',
  'paused',
  'rejected',
  'expired',
] as const;

export const AFFILIATE_COMMISSION_TYPES = [
  'percentage',
  'fixed',
  'recurring',
  'custom',
] as const;

export const RECURRING_PERIODS = ['monthly', 'yearly', 'lifetime', 'custom'] as const;

export const RESOURCE_LINK_TYPES = [
  'official_website',
  'affiliate_link',
  'documentation',
  'github_repo',
  'tutorial',
  'download',
  'promotional_offer',
] as const;

export const LINK_TYPE_LABELS: Record<(typeof RESOURCE_LINK_TYPES)[number], string> = {
  official_website: 'Official Website',
  affiliate_link: 'Affiliate Link',
  documentation: 'Documentation',
  github_repo: 'GitHub Repository',
  tutorial: 'Tutorial',
  download: 'Download',
  promotional_offer: 'Promotional Offer',
};

export function validateSafeHttpsUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Enter a valid URL starting with https://.' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only https:// URLs are permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs must not contain embedded credentials.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local')
  ) {
    return { ok: false, error: 'Private or local network hostnames are not allowed in public destinations.' };
  }

  return { ok: true, url: parsed.toString() };
}

const optionalHttpsUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .or(z.literal(''))
  .transform((v, ctx) => {
    if (!v) return null;
    const res = validateSafeHttpsUrl(v);
    if (!res.ok) {
      ctx.addIssue({ code: 'custom', message: res.error });
      return z.NEVER;
    }
    return res.url;
  });

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

export const affiliateProgramSchema = z
  .object({
    name: z.string().trim().min(2, 'Programme name must be 2–120 characters.').max(120),
    merchant_name: z.string().trim().min(2, 'Merchant name must be 2–120 characters.').max(120),
    network: optionalTrimmed(80),
    status: z.enum(AFFILIATE_PROGRAM_STATUSES).default('not_applied'),
    approval_confirmed: z.boolean().default(false),
    commission_enabled: z.boolean().default(false),
    commission_type: z.enum(AFFILIATE_COMMISSION_TYPES).default('percentage'),
    commission_rate: z
      .union([z.coerce.number().min(0).max(100), z.literal(''), z.null()])
      .optional()
      .transform((v) => (v === '' || v === undefined || v === null ? null : Number(v))),
    fixed_commission_amount: z
      .union([z.coerce.number().min(0), z.literal(''), z.null()])
      .optional()
      .transform((v) => (v === '' || v === undefined || v === null ? null : Number(v))),
    commission_currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/)
      .default('INR'),
    recurring_period: z
      .enum(RECURRING_PERIODS)
      .optional()
      .nullable()
      .or(z.literal(''))
      .transform((v) => (v ? v : null)),
    cookie_window_days: z
      .union([z.coerce.number().int().min(0).max(3650), z.literal(''), z.null()])
      .optional()
      .transform((v) => (v === '' || v === undefined || v === null ? null : Number(v))),
    allows_redirect: z.boolean().default(false),
    direct_link_required: z.boolean().default(false),
    custom_params_permitted: z.boolean().default(false),
    coupon_promotion_permitted: z.boolean().default(false),
    affiliate_account_ref: optionalTrimmed(160),
    programme_url: optionalHttpsUrl,
    terms_url: optionalHttpsUrl,
    approved_at: z.string().datetime({ offset: true }).optional().nullable(),
    activated_at: z.string().datetime({ offset: true }).optional().nullable(),
    expires_at: z.string().datetime({ offset: true }).optional().nullable(),
    last_verified_at: z.string().datetime({ offset: true }).optional().nullable(),
    approved_creative_assets: optionalTrimmed(1000),
    compliance_notes: optionalTrimmed(2000),
    private_notes: optionalTrimmed(2000),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'active' && !data.approval_confirmed) {
      ctx.addIssue({
        code: 'custom',
        path: ['approval_confirmed'],
        message: 'Active status requires explicit approval confirmation.',
      });
    }
    if (data.commission_enabled && (data.status !== 'active' || !data.approval_confirmed)) {
      ctx.addIssue({
        code: 'custom',
        path: ['commission_enabled'],
        message: 'Commission can only be enabled when the programme is approved and active.',
      });
    }
    if (data.allows_redirect && data.direct_link_required) {
      ctx.addIssue({
        code: 'custom',
        path: ['allows_redirect'],
        message: 'Redirects cannot be enabled when direct linking is required by programme terms.',
      });
    }
  });

export const resourceLinkSchema = z
  .object({
    resource_id: z.string().uuid(),
    affiliate_program_id: z.string().uuid().optional().nullable().or(z.literal('')).transform((v) => (v ? v : null)),
    link_type: z.enum(RESOURCE_LINK_TYPES),
    url: z.string().trim().transform((v, ctx) => {
      const res = validateSafeHttpsUrl(v);
      if (!res.ok) {
        ctx.addIssue({ code: 'custom', message: res.error });
        return z.NEVER;
      }
      return res.url;
    }),
    label: z.string().trim().min(1, 'Label is required.').max(80),
    is_primary: z.boolean().default(false),
    is_active: z.boolean().default(true),
    is_verified: z.boolean().default(false),
    starts_at: z.string().datetime({ offset: true }).optional().nullable(),
    expires_at: z.string().datetime({ offset: true }).optional().nullable(),
    sort_order: z.coerce.number().int().min(0).max(9999).default(100),
  })
  .superRefine((data, ctx) => {
    if (data.link_type === 'affiliate_link' && !data.affiliate_program_id) {
      ctx.addIssue({
        code: 'custom',
        path: ['affiliate_program_id'],
        message: 'Affiliate links must reference an affiliate programme.',
      });
    }
    if (data.starts_at && data.expires_at && Date.parse(data.expires_at) <= Date.parse(data.starts_at)) {
      ctx.addIssue({
        code: 'custom',
        path: ['expires_at'],
        message: 'Expiration time must be later than start time.',
      });
    }
  });

export type AffiliateProgramInput = z.infer<typeof affiliateProgramSchema>;
export type ResourceLinkInput = z.infer<typeof resourceLinkSchema>;
