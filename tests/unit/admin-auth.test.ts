import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { logger } from '@/lib/logger';
import {
  AUTH_RATE_LIMITS,
  checkOtpRequestRateLimit,
  checkOtpVerifyRateLimit,
  clearAuthRateLimitMemoryForTests,
  hashAuthRateKey,
  recordOtpVerifyFailure,
} from '@/lib/server/admin-rate-limit';
import {
  getSafeAdminRedirectPath,
  hasEmailOtpAmr,
} from '@/lib/server/admin-auth';

describe('Admin Email OTP Authentication Helpers & Rate Limiting', () => {
  beforeEach(() => {
    clearAuthRateLimitMemoryForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps every AdminAuthState to an allowlisted internal route', () => {
    expect(getSafeAdminRedirectPath('DISABLED')).toBe('/admin/auth-error?reason=disabled');
    expect(getSafeAdminRedirectPath('UNAUTHENTICATED')).toBe('/admin/login');
    expect(getSafeAdminRedirectPath('UNAUTHORIZED_USER')).toBe('/admin/auth-error?reason=unauthorized');
    expect(getSafeAdminRedirectPath('OWNER_INACTIVE')).toBe('/admin/auth-error?reason=inactive');
    expect(getSafeAdminRedirectPath('INVALID_AUTH_METHOD')).toBe('/admin/auth-error?reason=method');
    expect(getSafeAdminRedirectPath('AUTHENTICATED_OWNER')).toBe('/admin');
    expect(getSafeAdminRedirectPath('AUTH_SERVICE_UNAVAILABLE')).toBe('/admin/auth-error?reason=unavailable');
  });

  it('accepts only otp authentication method references in JWT amr claims', () => {
    expect(hasEmailOtpAmr([{ method: 'otp', timestamp: 1735530000 }])).toBe(true);
    expect(hasEmailOtpAmr(['otp'])).toBe(true);
    expect(hasEmailOtpAmr([{ method: 'password', timestamp: 1735530000 }])).toBe(false);
    expect(hasEmailOtpAmr([{ method: 'oauth', timestamp: 1735530000 }])).toBe(false);
    expect(hasEmailOtpAmr(['password'])).toBe(false);
    expect(hasEmailOtpAmr([])).toBe(false);
    expect(hasEmailOtpAmr(null)).toBe(false);
  });

  it('hashes auth rate-limit keys deterministically without storing raw identifiers', () => {
    const k1 = hashAuthRateKey('otp_email', 'Owner@Arrry.in ');
    const k2 = hashAuthRateKey('otp_email', 'owner@arrry.in');
    expect(k1).toBe(k2);
    expect(k1).not.toContain('owner@arrry.in');
    expect(k1).toHaveLength(32);

    const hmac1 = hashAuthRateKey('otp_email', 'owner@arrry.in', 'test-server-secret-1234567890');
    const hmac2 = hashAuthRateKey('otp_email', 'owner@arrry.in', 'different-secret-1234567890');
    expect(hmac1).toHaveLength(32);
    expect(hmac1).not.toBe(hmac2);
    expect(hmac1).not.toBe(k1);
  });

  it('enforces OTP resend cooldown and email/IP limits', async () => {
    const t0 = 1_700_000_000_000;
    const first = await checkOtpRequestRateLimit('owner@arrry.local', '127.0.0.1', t0);
    expect(first.allowed).toBe(true);

    // Immediate resend blocked by 60s cooldown
    const second = await checkOtpRequestRateLimit('owner@arrry.local', '127.0.0.1', t0 + 10_000);
    expect(second.allowed).toBe(false);
    expect(second.retryAfterSeconds).toBeGreaterThan(0);

    // After cooldown passes, 2nd & 3rd requests succeed; 4th within 15m is blocked
    const r2 = await checkOtpRequestRateLimit(
      'owner@arrry.local',
      '127.0.0.1',
      t0 + AUTH_RATE_LIMITS.otpResendCooldownMs + 1000,
    );
    expect(r2.allowed).toBe(true);

    const r3 = await checkOtpRequestRateLimit(
      'owner@arrry.local',
      '127.0.0.1',
      t0 + 2 * AUTH_RATE_LIMITS.otpResendCooldownMs + 2000,
    );
    expect(r3.allowed).toBe(true);

    const r4 = await checkOtpRequestRateLimit(
      'owner@arrry.local',
      '127.0.0.1',
      t0 + 3 * AUTH_RATE_LIMITS.otpResendCooldownMs + 3000,
    );
    expect(r4.allowed).toBe(false);
  });

  it('enforces 5-failure limit on OTP verification', async () => {
    const t0 = 1_700_000_000_000;
    for (let i = 0; i < 5; i++) {
      expect((await checkOtpVerifyRateLimit('owner@arrry.local', t0 + i)).allowed).toBe(true);
      await recordOtpVerifyFailure('owner@arrry.local', t0 + i);
    }
    expect((await checkOtpVerifyRateLimit('owner@arrry.local', t0 + 10)).allowed).toBe(false);
  });

  it('redacts sensitive token, secret, password, and cookie fields in logger', () => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
    logger.info('Auth event', {
      token: '123456',
      secret: 'JBSWY3DPEHPK3PXP',
      cookie: 'sb-access-token=xyz',
      safeField: 'ok',
    });
    expect(spy).toHaveBeenCalledOnce();
    const logged = spy.mock.calls[0]?.[0] as string;
    expect(logged).not.toContain('123456');
    expect(logged).not.toContain('JBSWY3DPEHPK3PXP');
    expect(logged).not.toContain('sb-access-token=xyz');
    expect(logged).toContain('[REDACTED]');
    expect(logged).toContain('ok');
  });
});
