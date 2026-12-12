import { describe, expect, it } from 'vitest';
import { getPublicEnv, getServerEnv } from '@/lib/env';

describe('Environment validation', () => {
  it('applies safe default for NEXT_PUBLIC_SITE_URL when unset', () => {
    const env = getPublicEnv({});
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('http://localhost:3000');
  });

  it('throws on invalid NEXT_PUBLIC_SITE_URL', () => {
    expect(() =>
      getPublicEnv({ NEXT_PUBLIC_SITE_URL: 'not-a-valid-url' }),
    ).toThrow(/Invalid public environment configuration/);
  });

  it('allows optional server credentials to be unset', () => {
    const env = getServerEnv({ NODE_ENV: 'test' });
    expect(env.NODE_ENV).toBe('test');
    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(env.CONTACT_RECIPIENT_EMAIL).toBeUndefined();
  });

  it('rejects malformed CONTACT_RECIPIENT_EMAIL', () => {
    expect(() =>
      getServerEnv({ CONTACT_RECIPIENT_EMAIL: 'invalid-email' }),
    ).toThrow(/Invalid server environment configuration/);
  });
});
