import { z } from 'zod';

function normalizeUrlOrigin(value: string): string {
  return value.trim().replace(/\/+$/, '');
}

function emptyToUndefined(value: string | undefined): string | undefined {
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export function parseStrictBoolean(
  value: string | undefined,
  defaultValue = false,
): boolean {
  const trimmed = emptyToUndefined(value);
  if (trimmed === undefined) return defaultValue;
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  throw new Error(`Invalid boolean environment value: "${trimmed}" (expected "true" or "false").`);
}

const strictBooleanSchema = (defaultValue = false) =>
  z
    .string()
    .optional()
    .transform((val, ctx) => {
      try {
        return parseStrictBoolean(val, defaultValue);
      } catch (err) {
        ctx.addIssue({
          code: 'custom',
          message: err instanceof Error ? err.message : 'Invalid boolean string',
        });
        return z.NEVER;
      }
    });

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .transform(normalizeUrlOrigin)
    .pipe(
      z
        .string()
        .url()
        .refine(
          (val) => val.startsWith('http://') || val.startsWith('https://'),
          'NEXT_PUBLIC_SITE_URL must start with http:// or https://',
        ),
    )
    .default('http://localhost:3000'),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
});

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_WEBHOOK_SECRET: z.string().min(1).optional(),
  CONTACT_SUBMISSION_ENABLED: strictBooleanSchema(false),
  CONTACT_QUERY_MANAGEMENT_ENABLED: strictBooleanSchema(false),
  CONTACT_OWNER_EMAIL: z.string().email().optional(),
  CONTACT_RECIPIENT_EMAIL: z.string().email().optional(),
  CONTACT_FROM_EMAIL: z.string().email().optional(),
  CONTACT_FROM_NAME: z.string().min(1).max(80).optional(),
  CONTACT_REPLY_TO_EMAIL: z.string().email().optional(),
  RESEND_FROM_EMAIL: z.string().min(1).optional(),
  CONTACT_RATE_LIMIT_SECRET: z.string().min(16).optional(),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  RESOURCES_ENABLED: strictBooleanSchema(false),
  AFFILIATE_LINKS_ENABLED: strictBooleanSchema(false),
  RESOURCE_ANALYTICS_ENABLED: strictBooleanSchema(false),
  ADMIN_USER_ID: z.string().optional(),
  AUTH_RATE_LIMIT_SECRET: z.string().min(16).optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function resolveSiteUrl(source: Record<string, string | undefined>): string | undefined {
  const explicit = emptyToUndefined(source.NEXT_PUBLIC_SITE_URL);
  if (explicit) return explicit;

  const vercelEnv = emptyToUndefined(source.VERCEL_ENV);
  if (vercelEnv === 'production') {
    const prodHost = emptyToUndefined(source.VERCEL_PROJECT_PRODUCTION_URL);
    return prodHost ? `https://${prodHost.replace(/^https?:\/\//, '')}` : 'https://arrry.in';
  }
  if (vercelEnv === 'preview') {
    const previewHost = emptyToUndefined(source.VERCEL_URL);
    if (previewHost) {
      return `https://${previewHost.replace(/^https?:\/\//, '')}`;
    }
  }

  return undefined;
}

export function getPublicEnv(source: Record<string, string | undefined> = process.env): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: resolveSiteUrl(source),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: emptyToUndefined(source.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
    NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(source.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: emptyToUndefined(
      source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid public environment configuration: ${issues}`);
  }

  return parsed.data;
}

export function getServerEnv(source: Record<string, string | undefined> = process.env): ServerEnv {
  if (typeof window !== 'undefined') {
    throw new Error('getServerEnv() must not be called in browser/client code.');
  }

  const parsed = serverEnvSchema.safeParse({
    NODE_ENV: emptyToUndefined(source.NODE_ENV),
    RESEND_API_KEY: emptyToUndefined(source.RESEND_API_KEY),
    RESEND_WEBHOOK_SECRET: emptyToUndefined(source.RESEND_WEBHOOK_SECRET),
    CONTACT_SUBMISSION_ENABLED: emptyToUndefined(source.CONTACT_SUBMISSION_ENABLED),
    CONTACT_QUERY_MANAGEMENT_ENABLED: emptyToUndefined(source.CONTACT_QUERY_MANAGEMENT_ENABLED),
    CONTACT_OWNER_EMAIL: emptyToUndefined(source.CONTACT_OWNER_EMAIL),
    CONTACT_RECIPIENT_EMAIL: emptyToUndefined(source.CONTACT_RECIPIENT_EMAIL),
    CONTACT_FROM_EMAIL: emptyToUndefined(source.CONTACT_FROM_EMAIL),
    CONTACT_FROM_NAME: emptyToUndefined(source.CONTACT_FROM_NAME),
    CONTACT_REPLY_TO_EMAIL: emptyToUndefined(source.CONTACT_REPLY_TO_EMAIL),
    RESEND_FROM_EMAIL: emptyToUndefined(source.RESEND_FROM_EMAIL),
    CONTACT_RATE_LIMIT_SECRET: emptyToUndefined(source.CONTACT_RATE_LIMIT_SECRET),
    TURNSTILE_SECRET_KEY: emptyToUndefined(source.TURNSTILE_SECRET_KEY),
    UPSTASH_REDIS_REST_URL: emptyToUndefined(source.UPSTASH_REDIS_REST_URL),
    UPSTASH_REDIS_REST_TOKEN: emptyToUndefined(source.UPSTASH_REDIS_REST_TOKEN),
    RESOURCES_ENABLED: emptyToUndefined(source.RESOURCES_ENABLED),
    AFFILIATE_LINKS_ENABLED: emptyToUndefined(source.AFFILIATE_LINKS_ENABLED),
    RESOURCE_ANALYTICS_ENABLED: emptyToUndefined(source.RESOURCE_ANALYTICS_ENABLED),
    ADMIN_USER_ID: emptyToUndefined(source.ADMIN_USER_ID),
    AUTH_RATE_LIMIT_SECRET: emptyToUndefined(source.AUTH_RATE_LIMIT_SECRET),
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid server environment configuration: ${issues}`);
  }

  return parsed.data;
}

export const publicEnv = getPublicEnv();
