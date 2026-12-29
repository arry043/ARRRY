import 'server-only';
import { createHash } from 'node:crypto';
import { getServerEnv } from '@/lib/env';
import { normalizeClientIp } from '@/lib/server/rate-limit';

export interface AuthRateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  backend: 'memory' | 'upstash';
}

export const AUTH_RATE_LIMITS = {
  otpEmailWindowMs: 15 * 60 * 1000,
  otpEmailMax: 3,
  otpIpWindowMs: 15 * 60 * 1000,
  otpIpMax: 10,
  otpResendCooldownMs: 60 * 1000,
  otpVerifyWindowMs: 10 * 60 * 1000,
  otpVerifyMaxFailures: 5,
  totpVerifyWindowMs: 10 * 60 * 1000,
  totpVerifyMaxFailures: 5,
} as const;

const buckets = new Map<string, number[]>();
const MAX_KEYS = 2000;

function pruneBuckets() {
  if (buckets.size > MAX_KEYS) {
    const oldest = buckets.keys().next().value;
    if (oldest !== undefined) {
      buckets.delete(oldest);
    }
  }
}

export function hashAuthRateKey(namespace: string, identifier: string): string {
  return createHash('sha256')
    .update(`arrry-auth:${namespace}:${identifier.trim().toLowerCase()}`)
    .digest('hex')
    .slice(0, 32);
}

function checkSlidingWindowMemory(
  key: string,
  windowMs: number,
  maxRequests: number,
  recordHit: boolean,
  now = Date.now(),
): AuthRateLimitDecision {
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, recent);
    return { allowed: false, retryAfterSeconds, backend: 'memory' };
  }

  if (recordHit) {
    recent.push(now);
    pruneBuckets();
    buckets.set(key, recent);
  }
  return { allowed: true, retryAfterSeconds: 0, backend: 'memory' };
}

async function checkUpstashWindow(
  key: string,
  windowMs: number,
  maxRequests: number,
  recordHit: boolean,
): Promise<AuthRateLimitDecision | null> {
  const env = getServerEnv();
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }

  const baseUrl = env.UPSTASH_REDIS_REST_URL.replace(/\/+$/, '');
  const headers = {
    Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
    'Content-Type': 'application/json',
  };

  try {
    const redisKey = `rl:${key}`;
    if (!recordHit) {
      const res = await fetch(`${baseUrl}/get/${encodeURIComponent(redisKey)}`, {
        headers,
        signal: AbortSignal.timeout(2500),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { result?: string | null };
      const count = Number(data.result ?? '0');
      if (Number.isFinite(count) && count >= maxRequests) {
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil(windowMs / 1000),
          backend: 'upstash',
        };
      }
      return { allowed: true, retryAfterSeconds: 0, backend: 'upstash' };
    }

    const ttlSeconds = Math.max(1, Math.ceil(windowMs / 1000));
    const res = await fetch(`${baseUrl}/pipeline`, {
      method: 'POST',
      headers,
      body: JSON.stringify([
        ['INCR', redisKey],
        ['EXPIRE', redisKey, String(ttlSeconds), 'NX'],
        ['TTL', redisKey],
      ]),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const results = (await res.json()) as Array<{ result?: number }>;
    const count = Number(results[0]?.result ?? 1);
    const ttl = Math.max(1, Number(results[2]?.result ?? ttlSeconds));
    return {
      allowed: count <= maxRequests,
      retryAfterSeconds: count <= maxRequests ? 0 : ttl,
      backend: 'upstash',
    };
  } catch {
    return null;
  }
}

async function checkLimit(
  namespace: string,
  identifier: string,
  windowMs: number,
  maxRequests: number,
  recordHit = true,
  now = Date.now(),
): Promise<AuthRateLimitDecision> {
  const key = hashAuthRateKey(namespace, identifier);
  const upstash = await checkUpstashWindow(key, windowMs, maxRequests, recordHit);
  if (upstash) return upstash;
  return checkSlidingWindowMemory(key, windowMs, maxRequests, recordHit, now);
}

export async function checkOtpRequestRateLimit(
  normalizedEmail: string,
  rawIp: string | null | undefined,
  now = Date.now(),
): Promise<AuthRateLimitDecision> {
  const cooldownCheck = await checkLimit(
    'otp_cooldown',
    normalizedEmail,
    AUTH_RATE_LIMITS.otpResendCooldownMs,
    1,
    false,
    now,
  );
  if (!cooldownCheck.allowed) return cooldownCheck;

  const ip = normalizeClientIp(rawIp);
  const ipDecision = await checkLimit(
    'otp_ip',
    ip,
    AUTH_RATE_LIMITS.otpIpWindowMs,
    AUTH_RATE_LIMITS.otpIpMax,
    true,
    now,
  );
  if (!ipDecision.allowed) return ipDecision;

  const emailDecision = await checkLimit(
    'otp_email',
    normalizedEmail,
    AUTH_RATE_LIMITS.otpEmailWindowMs,
    AUTH_RATE_LIMITS.otpEmailMax,
    true,
    now,
  );
  if (!emailDecision.allowed) return emailDecision;

  return checkLimit(
    'otp_cooldown',
    normalizedEmail,
    AUTH_RATE_LIMITS.otpResendCooldownMs,
    1,
    true,
    now,
  );
}

export async function checkOtpVerifyRateLimit(
  normalizedEmail: string,
  now = Date.now(),
): Promise<AuthRateLimitDecision> {
  return checkLimit(
    'otp_verify_fail',
    normalizedEmail,
    AUTH_RATE_LIMITS.otpVerifyWindowMs,
    AUTH_RATE_LIMITS.otpVerifyMaxFailures,
    false,
    now,
  );
}

export async function recordOtpVerifyFailure(
  normalizedEmail: string,
  now = Date.now(),
): Promise<AuthRateLimitDecision> {
  return checkLimit(
    'otp_verify_fail',
    normalizedEmail,
    AUTH_RATE_LIMITS.otpVerifyWindowMs,
    AUTH_RATE_LIMITS.otpVerifyMaxFailures,
    true,
    now,
  );
}

export async function checkTotpVerifyRateLimit(
  userId: string,
  now = Date.now(),
): Promise<AuthRateLimitDecision> {
  return checkLimit(
    'totp_verify_fail',
    userId,
    AUTH_RATE_LIMITS.totpVerifyWindowMs,
    AUTH_RATE_LIMITS.totpVerifyMaxFailures,
    false,
    now,
  );
}

export async function recordTotpVerifyFailure(
  userId: string,
  now = Date.now(),
): Promise<AuthRateLimitDecision> {
  return checkLimit(
    'totp_verify_fail',
    userId,
    AUTH_RATE_LIMITS.totpVerifyWindowMs,
    AUTH_RATE_LIMITS.totpVerifyMaxFailures,
    true,
    now,
  );
}

export function clearAuthRateLimitMemoryForTests() {
  buckets.clear();
}
