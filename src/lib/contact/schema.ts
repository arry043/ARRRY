import { z } from 'zod';
import {
  isServiceSlug,
  serviceCategories,
  serviceSlugs,
  type ServiceSlug,
} from '@/config/services';
import {
  DEFAULT_PHONE_COUNTRY,
  normalizeOptionalPhone,
} from '@/lib/contact/phone';

export const contactServiceValues = [...serviceSlugs, 'not-sure'] as const;
export type ContactServiceValue = (typeof contactServiceValues)[number];

export const contactBudgetValues = [
  'not-decided',
  'under-5k',
  '5k-15k',
  '15k-30k',
  '30k-plus',
] as const;
export type ContactBudgetValue = (typeof contactBudgetValues)[number];

export const contactTimelineValues = [
  'not-decided',
  'asap',
  'within-1-month',
  '1-3-months',
  '3-6-months',
  'flexible',
] as const;
export type ContactTimelineValue = (typeof contactTimelineValues)[number];

export const contactServiceOptions: { value: ContactServiceValue; label: string }[] = [
  ...serviceCategories.map((s) => ({
    value: s.slug as ContactServiceValue,
    label: s.title,
  })),
  { value: 'not-sure', label: 'Other / General Inquiry' },
];

export const contactBudgetOptions: { value: ContactBudgetValue; label: string }[] = [
  { value: 'not-decided', label: 'Not Decided Yet' },
  { value: 'under-5k', label: 'Under $5,000' },
  { value: '5k-15k', label: '$5,000 – $15,000' },
  { value: '15k-30k', label: '$15,000 – $30,000' },
  { value: '30k-plus', label: '$30,000+' },
];

export const contactTimelineOptions: { value: ContactTimelineValue; label: string }[] = [
  { value: 'not-decided', label: 'Flexible / Not Decided Yet' },
  { value: 'asap', label: 'As Soon As Possible' },
  { value: 'within-1-month', label: 'Within 1 Month' },
  { value: '1-3-months', label: '1–3 Months' },
  { value: '3-6-months', label: '3–6 Months' },
  { value: 'flexible', label: 'Flexible' },
];

export const CONTACT_DESCRIPTION_MIN = 20;
export const CONTACT_DESCRIPTION_MAX = 2000;
export const CONTACT_MAX_PAYLOAD_BYTES = 24_576;

const HEADER_INJECTION_REGEX = /[\r\n\0]/;

export function normalizeEmailForComparison(email: string): string {
  return email.trim().toLowerCase();
}

export function getBudgetCurrency(budget: ContactBudgetValue): string | null {
  if (budget === 'not-decided') return null;
  return 'USD';
}

export const contactInquirySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Please enter your full name (at least 2 characters).')
      .max(100, 'Name must be 100 characters or fewer.')
      .refine(
        (val) => !HEADER_INJECTION_REGEX.test(val),
        'Name contains invalid line breaks or control characters.',
      ),
    email: z
      .string()
      .trim()
      .max(254, 'Email address must be 254 characters or fewer.')
      .refine(
        (val) => !HEADER_INJECTION_REGEX.test(val),
        'Email address contains invalid characters.',
      )
      .pipe(z.string().email('Please enter a valid email address.')),
    phone: z.string().max(40, 'Phone number is too long.').optional().default(''),
    phoneCountry: z.string().max(8).optional().default(DEFAULT_PHONE_COUNTRY),
    service: z.enum(contactServiceValues, {
      error: 'Please select a valid service category.',
    }),
    description: z
      .string()
      .transform((val) => val.replace(/\r\n/g, '\n').trim())
      .pipe(
        z
          .string()
          .min(
            CONTACT_DESCRIPTION_MIN,
            `Please provide at least ${CONTACT_DESCRIPTION_MIN} characters describing your project.`,
          )
          .max(
            CONTACT_DESCRIPTION_MAX,
            `Project description must be ${CONTACT_DESCRIPTION_MAX} characters or fewer.`,
          ),
      ),
    budget: z
      .enum(contactBudgetValues, {
        error: 'Please select a valid budget range.',
      })
      .optional()
      .default('not-decided'),
    timeline: z
      .enum(contactTimelineValues, {
        error: 'Please select a valid timeline option.',
      })
      .optional()
      .default('not-decided'),
    website: z.string().max(200).optional().default(''),
    turnstileToken: z.string().max(4096).optional(),
    idempotencyKey: z.string().max(128).optional(),
    source: z.string().max(64).optional(),
    sourcePage: z.string().max(200).optional(),
    utmSource: z.string().max(100).optional(),
    utmMedium: z.string().max(100).optional(),
    utmCampaign: z.string().max(100).optional(),
  })
  .superRefine((data, ctx) => {
    const phoneCheck = normalizeOptionalPhone(data.phone, data.phoneCountry);
    if (!phoneCheck.valid) {
      ctx.addIssue({
        code: 'custom',
        path: ['phone'],
        message: phoneCheck.error ?? 'Please enter a valid phone number.',
      });
    }
  })
  .transform((data) => {
    const phoneCheck = normalizeOptionalPhone(data.phone, data.phoneCountry);
    return {
      ...data,
      email: data.email.trim(),
      normalizedEmail: normalizeEmailForComparison(data.email),
      phoneE164: phoneCheck.e164,
      phoneCountry: phoneCheck.country,
    };
  });

export type ContactInquiryInput = z.input<typeof contactInquirySchema>;
export type ValidatedContactInquiry = z.output<typeof contactInquirySchema>;

export function resolvePreselectedService(
  value?: string | null,
): ContactServiceValue {
  if (!value) return 'not-sure';
  const trimmed = value.trim();
  if (trimmed === 'not-sure') return 'not-sure';
  if (isServiceSlug(trimmed)) return trimmed as ServiceSlug;
  return 'not-sure';
}

export function getServiceLabel(value: ContactServiceValue): string {
  return (
    contactServiceOptions.find((opt) => opt.value === value)?.label ??
    'Other / General Inquiry'
  );
}

export function getBudgetLabel(value: ContactBudgetValue): string {
  return (
    contactBudgetOptions.find((opt) => opt.value === value)?.label ??
    'Not Decided Yet'
  );
}

export function getTimelineLabel(value: ContactTimelineValue): string {
  return (
    contactTimelineOptions.find((opt) => opt.value === value)?.label ??
    'Flexible / Not Decided Yet'
  );
}
