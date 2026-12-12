import { z } from 'zod';

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url()
    .default('http://localhost:3000'),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
});

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  RESEND_API_KEY: z.string().min(1).optional(),
  CONTACT_RECIPIENT_EMAIL: z.string().email().optional(),
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function emptyToUndefined(value: string | undefined): string | undefined {
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export function getPublicEnv(source: Record<string, string | undefined> = process.env): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(source.NEXT_PUBLIC_SITE_URL),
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
    TURNSTILE_SECRET_KEY: emptyToUndefined(source.TURNSTILE_SECRET_KEY),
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
