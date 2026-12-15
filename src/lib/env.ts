import { z } from 'zod';

function normalizeUrlOrigin(value: string): string {
  return value.trim().replace(/\/+$/, '');
}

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
});

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  RESEND_API_KEY: z.string().min(1).optional(),
  CONTACT_RECIPIENT_EMAIL: z.string().email().optional(),
  RESEND_FROM_EMAIL: z.string().min(1).optional(),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function emptyToUndefined(value: string | undefined): string | undefined {
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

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
    CONTACT_RECIPIENT_EMAIL: emptyToUndefined(source.CONTACT_RECIPIENT_EMAIL),
    RESEND_FROM_EMAIL: emptyToUndefined(source.RESEND_FROM_EMAIL),
    TURNSTILE_SECRET_KEY: emptyToUndefined(source.TURNSTILE_SECRET_KEY),
    UPSTASH_REDIS_REST_URL: emptyToUndefined(source.UPSTASH_REDIS_REST_URL),
    UPSTASH_REDIS_REST_TOKEN: emptyToUndefined(source.UPSTASH_REDIS_REST_TOKEN),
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
