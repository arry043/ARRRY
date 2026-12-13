import { createHash } from 'node:crypto';

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
}

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const DUPLICATE_WINDOW_MS = 60 * 1000; // 60 seconds
const MAX_TRACKED_KEYS = 5000;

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

export function hashRateLimitKey(rawIdentifier: string): string {
  return createHash('sha256').update(rawIdentifier).digest('hex').slice(0, 24);
}

export function checkInquiryRateLimit(
  rawIdentifier: string,
  now = Date.now(),
): RateLimitDecision {
  const key = hashRateLimitKey(rawIdentifier);
  const cutoff = now - WINDOW_MS;
  const recent = (requestLog.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000),
    );
    requestLog.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  pruneMapSize(requestLog);
  requestLog.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkDuplicateSubmission(
  email: string,
  service: string,
  description: string,
  now = Date.now(),
): boolean {
  const digest = createHash('sha256')
    .update(`${email}|${service}|${description}`)
    .digest('hex')
    .slice(0, 24);

  const lastSeen = duplicateLog.get(digest);
  if (lastSeen && now - lastSeen < DUPLICATE_WINDOW_MS) {
    return true;
  }

  pruneMapSize(duplicateLog);
  duplicateLog.set(digest, now);
  return false;
}

export function resetRateLimitStoreForTests() {
  requestLog.clear();
  duplicateLog.clear();
}
