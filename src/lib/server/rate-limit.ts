import { createHash } from 'node:crypto';
import { getServerEnv } from '@/lib/env';
import { AppError } from '@/lib/errors';

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  backend?: 'memory' | 'upstash';
}

export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const RATE_LIMIT_MAX_REQUESTS = 5;
export const DUPLICATE_WINDOW_MS = 60 * 1000; // 60 seconds
const MAX_TRACKED_KEYS = 5000;
const REDIS_TIMEOUT_MS = 3000;

const requestLog = new Map<string, number[]>();
const duplicateLog = new Map<string, number>();

function pruneMapSize<V>(map: Map<string, V>) {
  if (map.size > MAX_TRACKED_KEYS) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) {
      map.delete(firstKey);
    }
  }
}

export function normalizeClientIp(rawIdentifier: string | null | undefined): string {
  if (!rawIdentifier || typeof rawIdentifier !== 'string') {
    return 'unknown';
  }
  const trimmed = rawIdentifier.split(',')[0]?.trim() ?? '';
  if (!trimmed || trimmed.length > 128 || !/^[a-fA-F0-9.:_-]+$/.test(trimmed)) {
    return 'unknown';
  }
  return trimmed;
}

export function hashRateLimitKey(rawIdentifier: string): string {
  return createHash('sha256')
    .update(normalizeClientIp(rawIdentifier))
    .digest('hex')
    .slice(0, 24);
}

export function hashDuplicateSubmission(
  email: string,
  service: string,
  description: string,
): string {
  return createHash('sha256')
    .update(`${email}|${service}|${description}`)
    .digest('hex')
    .slice(0, 24);
}

export function checkInquiryRateLimit(
  rawIdentifier: string,
  now = Date.now(),
): RateLimitDecision {
  const key = hashRateLimitKey(rawIdentifier);
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (requestLog.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000),
    );
    requestLog.set(key, recent);
    return { allowed: false, retryAfterSeconds, backend: 'memory' };
  }

  recent.push(now);
  pruneMapSize(requestLog);
  requestLog.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0, backend: 'memory' };
}

export function checkDuplicateSubmission(
  email: string,
  service: string,
  description: string,
  now = Date.now(),
): boolean {
  const digest = hashDuplicateSubmission(email, service, description);
  const lastSeen = duplicateLog.get(digest);
  if (lastSeen && now - lastSeen < DUPLICATE_WINDOW_MS) {
    return true;
  }

  pruneMapSize(duplicateLog);
  duplicateLog.set(digest, now);
  return false;
}

export interface DistributedRateLimiterOptions {
  redisUrl?: string;
  redisToken?: string;
  fetchImpl?: typeof fetch;
}

interface UpstashPipelineResultItem {
  result?: unknown;
  error?: string;
}

export interface DistributedRateLimiter {
  backend: 'memory' | 'upstash';
  checkRateLimit(rawIp: string | null | undefined): Promise<RateLimitDecision>;
  checkDuplicate(
    email: string,
    service: string,
    description: string,
  ): Promise<boolean>;
}

async function runUpstashPipeline(
  redisUrl: string,
  redisToken: string,
  commands: unknown[][],
  fetchImpl: typeof fetch,
): Promise<UpstashPipelineResultItem[]> {
  const endpoint = `${redisUrl.replace(/\/+$/, '')}/pipeline`;
  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
      signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
  } catch {
    throw new AppError(
      'INTERNAL_ERROR',
      'Rate-limit service is temporarily unavailable. Please try again shortly.',
      503,
      'Upstash Redis network/timeout error',
    );
  }

  if (!response.ok) {
    throw new AppError(
      'INTERNAL_ERROR',
      'Rate-limit service is temporarily unavailable. Please try again shortly.',
      503,
      `Upstash Redis returned HTTP ${response.status}`,
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | UpstashPipelineResultItem[]
    | null;
  if (!Array.isArray(payload) || payload.length !== commands.length) {
    throw new AppError(
      'INTERNAL_ERROR',
      'Rate-limit service is temporarily unavailable. Please try again shortly.',
      503,
      'Invalid Upstash Redis pipeline response',
    );
  }

  for (const item of payload) {
    if (item.error) {
      throw new AppError(
        'INTERNAL_ERROR',
        'Rate-limit service is temporarily unavailable. Please try again shortly.',
        503,
        `Upstash Redis command error: ${item.error}`,
      );
    }
  }

  return payload;
}

export function createDistributedRateLimiter(
  options: DistributedRateLimiterOptions = {},
): DistributedRateLimiter {
  const env = options.redisUrl ? undefined : getServerEnv();
  const redisUrl = options.redisUrl ?? env?.UPSTASH_REDIS_REST_URL;
  const redisToken = options.redisToken ?? env?.UPSTASH_REDIS_REST_TOKEN;
  const fetchImpl = options.fetchImpl ?? fetch;

  if (redisUrl && redisToken) {
    return {
      backend: 'upstash',
      async checkRateLimit(rawIp) {
        const key = `arrry:ratelimit:inquiry:${hashRateLimitKey(normalizeClientIp(rawIp))}`;
        const results = await runUpstashPipeline(
          redisUrl,
          redisToken,
          [
            ['INCR', key],
            ['PTTL', key],
          ],
          fetchImpl,
        );

        const count = Number(results[0]?.result ?? 0);
        const pttl = Number(results[1]?.result ?? -1);

        if (count === 1 || pttl < 0) {
          await runUpstashPipeline(
            redisUrl,
            redisToken,
            [['PEXPIRE', key, RATE_LIMIT_WINDOW_MS]],
            fetchImpl,
          );
        }

        if (count > RATE_LIMIT_MAX_REQUESTS) {
          const remainingMs = pttl > 0 ? pttl : RATE_LIMIT_WINDOW_MS;
          return {
            allowed: false,
            retryAfterSeconds: Math.max(1, Math.ceil(remainingMs / 1000)),
            backend: 'upstash',
          };
        }

        return { allowed: true, retryAfterSeconds: 0, backend: 'upstash' };
      },
      async checkDuplicate(email, service, description) {
        const digest = hashDuplicateSubmission(email, service, description);
        const key = `arrry:dup:inquiry:${digest}`;
        const results = await runUpstashPipeline(
          redisUrl,
          redisToken,
          [['SET', key, '1', 'PX', DUPLICATE_WINDOW_MS, 'NX']],
          fetchImpl,
        );
        return results[0]?.result !== 'OK';
      },
    };
  }

  return {
    backend: 'memory',
    async checkRateLimit(rawIp) {
      return checkInquiryRateLimit(normalizeClientIp(rawIp));
    },
    async checkDuplicate(email, service, description) {
      return checkDuplicateSubmission(email, service, description);
    },
  };
}

export function resetRateLimitStoreForTests() {
  requestLog.clear();
  duplicateLog.clear();
}
