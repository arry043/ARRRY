import { beforeEach, describe, expect, it } from 'vitest';
import { AppError } from '@/lib/errors';
import {
  checkDuplicateSubmission,
  checkInquiryRateLimit,
  createDistributedRateLimiter,
  hashRateLimitKey,
  normalizeClientIp,
  resetRateLimitStoreForTests,
} from '@/lib/server/rate-limit';

describe('In-memory rate limiting & duplicate protection (Phase 13.1)', () => {
  beforeEach(() => {
    resetRateLimitStoreForTests();
  });

  it('allows up to 5 requests from a single client and blocks the 6th', () => {
    const base = 1_700_000_000_000;
    for (let i = 0; i < 5; i++) {
      const decision = checkInquiryRateLimit('203.0.113.10', base + i * 1000);
      expect(decision.allowed).toBe(true);
    }

    const blocked = checkInquiryRateLimit('203.0.113.10', base + 6000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('isolates rate-limit buckets across different client IPs', () => {
    const base = 1_700_000_000_000;
    for (let i = 0; i < 5; i++) {
      checkInquiryRateLimit('203.0.113.10', base + i * 100);
    }
    expect(checkInquiryRateLimit('203.0.113.10', base + 600).allowed).toBe(
      false,
    );
    expect(checkInquiryRateLimit('203.0.113.11', base + 600).allowed).toBe(
      true,
    );
  });

  it('detects duplicate submissions within 60 seconds and allows after window', () => {
    const base = 1_700_000_000_000;
    expect(
      checkDuplicateSubmission(
        'alex@example.com',
        'web-development',
        'Build a web platform for our team.',
        base,
      ),
    ).toBe(false);

    expect(
      checkDuplicateSubmission(
        'alex@example.com',
        'web-development',
        'Build a web platform for our team.',
        base + 10_000,
      ),
    ).toBe(true);

    expect(
      checkDuplicateSubmission(
        'alex@example.com',
        'web-development',
        'Build a web platform for our team.',
        base + 61_000,
      ),
    ).toBe(false);
  });

  it('handles concurrent burst checks deterministically in a single instance', async () => {
    const base = 1_700_000_000_000;
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, idx) =>
        Promise.resolve(checkInquiryRateLimit('198.51.100.7', base + idx)),
      ),
    );
    const allowedCount = results.filter((r) => r.allowed).length;
    const blockedCount = results.filter((r) => !r.allowed).length;
    expect(allowedCount).toBe(5);
    expect(blockedCount).toBe(3);
  });

  it('demonstrates that process restart resets in-memory counters (serverless limitation)', () => {
    const base = 1_700_000_000_000;
    for (let i = 0; i < 5; i++) {
      checkInquiryRateLimit('198.51.100.99', base + i);
    }
    expect(checkInquiryRateLimit('198.51.100.99', base + 10).allowed).toBe(
      false,
    );

    // Simulate cold start / container restart
    resetRateLimitStoreForTests();
    expect(checkInquiryRateLimit('198.51.100.99', base + 20).allowed).toBe(
      true,
    );
  });

  it('hashes raw identifiers so client IPs are never stored in plaintext', () => {
    const hashed = hashRateLimitKey('203.0.113.10');
    expect(hashed).toHaveLength(24);
    expect(hashed).not.toContain('203.0.113.10');
  });

  it('normalizes malformed or missing IP headers safely', () => {
    expect(normalizeClientIp(undefined)).toBe('unknown');
    expect(normalizeClientIp('   ')).toBe('unknown');
    expect(normalizeClientIp('invalid ip with spaces!')).toBe('unknown');
    expect(normalizeClientIp('203.0.113.5, 10.0.0.1')).toBe('203.0.113.5');
  });

  it('shares rate-limit counters and duplicate locks across two independent instances via mocked Upstash Redis REST', async () => {
    let now = 1_700_000_000_000;
    const redisStore = new Map<string, { value: string; expiresAt: number }>();

    const mockFetch: typeof fetch = async (_url, init) => {
      const commands = JSON.parse(String(init?.body ?? '[]')) as unknown[][];
      const results = commands.map((cmd) => {
        const op = String(cmd[0]);
        const key = String(cmd[1]);

        const existing = redisStore.get(key);
        if (existing && existing.expiresAt <= now) {
          redisStore.delete(key);
        }

        if (op === 'INCR') {
          const cur = redisStore.get(key);
          const next = (cur ? Number(cur.value) : 0) + 1;
          redisStore.set(key, {
            value: String(next),
            expiresAt: cur ? cur.expiresAt : now + 600_000,
          });
          return { result: next };
        }
        if (op === 'PTTL') {
          const cur = redisStore.get(key);
          return { result: cur ? cur.expiresAt - now : -1 };
        }
        if (op === 'PEXPIRE') {
          const cur = redisStore.get(key);
          if (cur) {
            cur.expiresAt = now + Number(cmd[2]);
          }
          return { result: 1 };
        }
        if (op === 'SET') {
          if (cmd.includes('NX') && redisStore.has(key)) {
            return { result: null };
          }
          redisStore.set(key, {
            value: String(cmd[2]),
            expiresAt: now + Number(cmd[4]),
          });
          return { result: 'OK' };
        }
        return { error: `Unsupported command ${op}` };
      });

      return new Response(JSON.stringify(results), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const instanceA = createDistributedRateLimiter({
      redisUrl: 'https://example.upstash.io',
      redisToken: 'test-token',
      fetchImpl: mockFetch,
    });
    const instanceB = createDistributedRateLimiter({
      redisUrl: 'https://example.upstash.io',
      redisToken: 'test-token',
      fetchImpl: mockFetch,
    });

    // 3 requests on Instance A + 2 requests on Instance B = 5 allowed
    for (let i = 0; i < 3; i++) {
      expect((await instanceA.checkRateLimit('198.51.100.42')).allowed).toBe(
        true,
      );
    }
    for (let i = 0; i < 2; i++) {
      expect((await instanceB.checkRateLimit('198.51.100.42')).allowed).toBe(
        true,
      );
    }

    // 6th request on Instance B is blocked because counter is shared
    const blocked = await instanceB.checkRateLimit('198.51.100.42');
    expect(blocked.allowed).toBe(false);
    expect(blocked.backend).toBe('upstash');

    // Duplicate lock shared across instances
    expect(
      await instanceA.checkDuplicate(
        'sam@example.com',
        'web-development',
        'Need a SaaS web portal.',
      ),
    ).toBe(false);
    expect(
      await instanceB.checkDuplicate(
        'sam@example.com',
        'web-development',
        'Need a SaaS web portal.',
      ),
    ).toBe(true);

    // Advance past 10-minute window -> expired window allows requests again
    now += 601_000;
    expect((await instanceA.checkRateLimit('198.51.100.42')).allowed).toBe(
      true,
    );
  });

  it('fails closed (503) when configured Upstash Redis returns an error', async () => {
    const failingLimiter = createDistributedRateLimiter({
      redisUrl: 'https://example.upstash.io',
      redisToken: 'test-token',
      fetchImpl: async () => new Response('Internal Error', { status: 500 }),
    });

    await expect(
      failingLimiter.checkRateLimit('198.51.100.42'),
    ).rejects.toBeInstanceOf(AppError);
  });
});
