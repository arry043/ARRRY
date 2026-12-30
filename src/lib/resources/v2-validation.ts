import { z } from 'zod';

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const CURRENCY_REGEX = /^[A-Z]{3}$/;

export const COLLECTION_STATUSES = ['draft', 'scheduled', 'published', 'archived'] as const;
export const OFFER_STATUSES = ['draft', 'scheduled', 'active', 'paused', 'expired', 'archived'] as const;
export const OFFER_TYPES = [
  'percentage_discount',
  'fixed_discount',
  'free_trial',
  'free_credits',
  'extended_trial',
  'student_discount',
  'lifetime_deal',
  'seasonal_promotion',
  'bundle_offer',
  'other',
] as const;
export const DISCOUNT_TYPES = ['percentage', 'fixed', 'trial', 'credits', 'none'] as const;
export const TRANSACTION_TYPES = ['commission', 'bonus', 'adjustment', 'reversal'] as const;
export const TRANSACTION_STATUSES = [
  'pending',
  'confirmed',
  'rejected',
  'reversed',
  'partially_settled',
  'settled',
] as const;
export const PAYOUT_STATUSES = [
  'expected',
  'processing',
  'received',
  'failed',
  'cancelled',
  'reversed',
] as const;
export const CAMPAIGN_STATUSES = ['draft', 'active', 'paused', 'completed', 'archived'] as const;

export const collectionInputSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    slug: z.string().trim().min(2).max(120).regex(SLUG_REGEX, 'Invalid collection slug'),
    subtitle: z.string().trim().max(220).optional().nullable(),
    description: z.string().trim().max(500).default(''),
    introduction: z.string().trim().max(8000).optional().nullable(),
    icon: z.string().trim().min(1).max(60).default('Layers3'),
    status: z.enum(COLLECTION_STATUSES).default('draft'),
    isFeatured: z.boolean().default(false),
    sortOrder: z.number().int().min(0).default(100),
    publishedAt: z.string().datetime().optional().nullable(),
    seoTitle: z.string().trim().max(160).optional().nullable(),
    seoDescription: z.string().trim().max(320).optional().nullable(),
  })
  .refine(
    (data) =>
      (data.status !== 'published' && data.status !== 'scheduled') ||
      Boolean(data.publishedAt),
    { message: 'Published or scheduled collections require a publication timestamp.', path: ['publishedAt'] },
  );

export const offerInputSchema = z
  .object({
    resourceId: z.string().uuid(),
    affiliateProgramId: z.string().uuid().optional().nullable(),
    title: z.string().trim().min(2).max(160),
    slug: z.string().trim().min(2).max(120).regex(SLUG_REGEX, 'Invalid offer slug'),
    description: z.string().trim().max(1000).default(''),
    offerType: z.enum(OFFER_TYPES).default('percentage_discount'),
    discountType: z.enum(DISCOUNT_TYPES).default('percentage'),
    discountValue: z.number().nonnegative().optional().nullable(),
    currency: z.string().trim().regex(CURRENCY_REGEX, 'ISO 4217 currency required').optional().nullable(),
    couponCode: z
      .string()
      .trim()
      .min(2)
      .max(64)
      .regex(/^\S+$/, 'Coupon code cannot contain spaces')
      .optional()
      .nullable(),
    destinationUrl: z.string().trim().url().refine((u) => u.startsWith('https://'), 'HTTPS URL required'),
    redemptionInstructions: z.string().trim().max(600).optional().nullable(),
    terms: z.string().trim().max(1000).optional().nullable(),
    termsUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), 'HTTPS URL required')
      .optional()
      .nullable(),
    eligibility: z.string().trim().max(240).optional().nullable(),
    startsAt: z.string().datetime().optional().nullable(),
    expiresAt: z.string().datetime().optional().nullable(),
    status: z.enum(OFFER_STATUSES).default('draft'),
    isFeatured: z.boolean().default(false),
  })
  .refine(
    (data) =>
      !data.startsAt || !data.expiresAt || new Date(data.expiresAt).getTime() > new Date(data.startsAt).getTime(),
    { message: 'Expiration must be after start date.', path: ['expiresAt'] },
  )
  .refine(
    (data) =>
      data.discountType !== 'percentage' ||
      data.discountValue == null ||
      (data.discountValue > 0 && data.discountValue <= 100),
    { message: 'Percentage discount must be between 0 and 100.', path: ['discountValue'] },
  )
  .refine(
    (data) =>
      data.discountType !== 'fixed' ||
      (data.discountValue != null && data.discountValue > 0 && Boolean(data.currency)),
    { message: 'Fixed discount requires a positive value and currency.', path: ['discountValue'] },
  );

export const transactionInputSchema = z.object({
  affiliateProgramId: z.string().uuid(),
  resourceId: z.string().uuid().optional().nullable(),
  resourceLinkId: z.string().uuid().optional().nullable(),
  campaignId: z.string().uuid().optional().nullable(),
  externalTransactionId: z.string().trim().min(1).max(120).optional().nullable(),
  transactionDate: z.string().datetime(),
  conversionDate: z.string().datetime().optional().nullable(),
  transactionType: z.enum(TRANSACTION_TYPES).default('commission'),
  orderAmount: z.number().nonnegative().optional().nullable(),
  commissionAmount: z.number(),
  currency: z.string().trim().regex(CURRENCY_REGEX, 'ISO 4217 currency required'),
  exchangeRate: z.number().positive().default(1),
  exchangeRateSource: z.string().trim().max(80).optional().nullable(),
  exchangeRateDate: z.string().optional().nullable(),
  baseCurrency: z.string().trim().regex(CURRENCY_REGEX).default('INR'),
  status: z.enum(TRANSACTION_STATUSES).default('pending'),
  source: z.enum(['manual', 'csv_import', 'api', 'webhook']).default('manual'),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const payoutInputSchema = z
  .object({
    affiliateProgramId: z.string().uuid(),
    externalPayoutReference: z.string().trim().min(1).max(120).optional().nullable(),
    payoutDate: z.string().datetime(),
    grossAmount: z.number().nonnegative(),
    fees: z.number().nonnegative().default(0),
    withholdingAmount: z.number().nonnegative().default(0),
    currency: z.string().trim().regex(CURRENCY_REGEX),
    exchangeRate: z.number().positive().default(1),
    exchangeRateSource: z.string().trim().max(80).optional().nullable(),
    exchangeRateDate: z.string().optional().nullable(),
    baseCurrency: z.string().trim().regex(CURRENCY_REGEX).default('INR'),
    paymentMethod: z.string().trim().min(2).max(60).default('bank_transfer'),
    status: z.enum(PAYOUT_STATUSES).default('expected'),
    notes: z.string().trim().max(1000).optional().nullable(),
  })
  .refine((data) => data.grossAmount >= data.fees + data.withholdingAmount, {
    message: 'Fees and withholding cannot exceed gross payout amount.',
    path: ['fees'],
  });

export const campaignInputSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().min(2).max(120).regex(SLUG_REGEX),
  resourceId: z.string().uuid().optional().nullable(),
  collectionId: z.string().uuid().optional().nullable(),
  offerId: z.string().uuid().optional().nullable(),
  utmSource: z.string().trim().min(1).max(80),
  utmMedium: z.string().trim().min(1).max(80),
  utmCampaign: z.string().trim().min(1).max(120),
  utmContent: z.string().trim().max(120).optional().nullable(),
  utmTerm: z.string().trim().max(120).optional().nullable(),
  destinationPath: z.string().trim().min(1).refine((p) => p.startsWith('/'), 'Must start with /'),
  status: z.enum(CAMPAIGN_STATUSES).default('active'),
  notes: z.string().trim().max(500).optional().nullable(),
});

export function isOfferCurrentlyActive(offer: {
  status: string;
  startsAt?: string | null;
  expiresAt?: string | null;
}, nowMs = Date.now()): boolean {
  if (offer.status !== 'active' && offer.status !== 'scheduled') return false;
  if (offer.status === 'scheduled') {
    if (!offer.startsAt || new Date(offer.startsAt).getTime() > nowMs) return false;
  }
  if (offer.startsAt && new Date(offer.startsAt).getTime() > nowMs) return false;
  if (offer.expiresAt && new Date(offer.expiresAt).getTime() <= nowMs) return false;
  return true;
}
