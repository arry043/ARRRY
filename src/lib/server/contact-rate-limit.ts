import 'server-only';
import { createHash, createHmac } from 'node:crypto';
import { getServerEnv } from '@/lib/env';
import { logger } from '@/lib/logger';
import {
  checkDuplicateSubmission,
  checkInquiryRateLimit,
  normalizeClientIp,
} from '@/lib/server/rate-limit';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

export type ContactRateLimitNamespace =
  | 'contact_ip'
  | 'contact_email'
  | 'contact_cooldown'
  | 'owner_outbound';

export interface ContactRateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  backend: 'postgres' | 'memory';
}

const DB_TIMEOUT_MS = 2500;

export function hashContactRateKey(
  namespace: ContactRateLimitNamespace,
  identifier: string,
  secretOverride?: string,
): string {
  const payload = `arrry-contact:${namespace}:${identifier.trim().toLowerCase()}`;
  const secret = secretOverride ?? getServerEnv().CONTACT_RATE_LIMIT_SECRET;
  if (secret) {
    return createHmac('sha256', secret).update(payload).digest('hex').slice(0, 32);
  }
  return createHash('sha256').update(payload).digest('hex').slice(0, 32);
}

async function checkPostgresContactLimit(
  namespace: ContactRateLimitNamespace,
  keyHash: string,
  recordHit: boolean,
): Promise<ContactRateLimitDecision | null> {
  let secret: string | undefined;
  let supabase;
  try {
    secret = getServerEnv().CONTACT_RATE_LIMIT_SECRET;
    if (!secret) return null;
    supabase = createPublicSupabaseClient();
  } catch {
    return null;
  }

  if (!supabase) return null;

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    const rpcPromise = supabase.rpc('check_contact_rate_limit', {
      p_namespace: namespace,
      p_key_hash: keyHash,
      p_record_hit: recordHit,
      p_server_secret: secret,
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(
        () => reject(new Error('Postgres contact rate-limit RPC timed out')),
        DB_TIMEOUT_MS,
      );
    });

    const { data, error } = await Promise.race([rpcPromise, timeoutPromise]);
    if (error || !Array.isArray(data) || data.length === 0) {
      logger.warn('Distributed contact rate-limit RPC failed; falling back', {
        namespace,
        code: error?.code ?? 'EMPTY_RESULT',
      });
      return null;
    }

    const row = data[0] as { allowed: boolean; retry_after_seconds: number };
    return {
      allowed: Boolean(row.allowed),
      retryAfterSeconds: Math.max(0, Number(row.retry_after_seconds ?? 0)),
      backend: 'postgres',
    };
  } catch (err) {
    logger.warn('Distributed contact rate-limit unavailable; falling back', {
      namespace,
      reason: err instanceof Error ? err.message : 'unknown',
    });
    return null;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export async function checkContactSubmissionRateLimit(
  rawIp: string | null | undefined,
  normalizedEmail: string,
): Promise<ContactRateLimitDecision> {
  const ip = normalizeClientIp(rawIp);
  const ipKey = hashContactRateKey('contact_ip', ip);
  const pgIp = await checkPostgresContactLimit('contact_ip', ipKey, true);
  if (pgIp) {
    if (!pgIp.allowed) return pgIp;
  } else {
    const memIp = checkInquiryRateLimit(ip);
    if (!memIp.allowed) {
      return {
        allowed: false,
        retryAfterSeconds: memIp.retryAfterSeconds,
        backend: 'memory',
      };
    }
  }

  const emailKey = hashContactRateKey('contact_email', normalizedEmail);
  const pgEmail = await checkPostgresContactLimit('contact_email', emailKey, true);
  if (pgEmail && !pgEmail.allowed) {
    return pgEmail;
  }

  const cooldownKey = hashContactRateKey('contact_cooldown', normalizedEmail);
  const pgCooldown = await checkPostgresContactLimit('contact_cooldown', cooldownKey, true);
  if (pgCooldown && !pgCooldown.allowed) {
    return pgCooldown;
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    backend: pgIp ? 'postgres' : 'memory',
  };
}

export async function checkContactDuplicateFallback(
  email: string,
  service: string,
  description: string,
): Promise<boolean> {
  return checkDuplicateSubmission(email, service, description);
}

export async function checkOwnerOutboundRateLimit(
  ownerId: string,
): Promise<ContactRateLimitDecision> {
  const key = hashContactRateKey('owner_outbound', ownerId);
  const pg = await checkPostgresContactLimit('owner_outbound', key, true);
  if (pg) return pg;
  return { allowed: true, retryAfterSeconds: 0, backend: 'memory' };
}
