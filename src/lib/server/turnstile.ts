import { getServerEnv } from '@/lib/env';

export interface TurnstileVerificationResult {
  enabled: boolean;
  verified: boolean;
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string,
  fetchImpl: typeof fetch = fetch,
): Promise<TurnstileVerificationResult> {
  const env = getServerEnv();
  const secret = env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    return { enabled: false, verified: true };
  }

  if (!token || token.trim().length === 0) {
    return { enabled: true, verified: false };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
    });
    if (remoteIp) {
      body.set('remoteip', remoteIp);
    }

    const response = await fetchImpl(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) {
      return { enabled: true, verified: false };
    }

    const data = (await response.json()) as { success?: boolean };
    return { enabled: true, verified: Boolean(data.success) };
  } catch {
    return { enabled: true, verified: false };
  }
}
