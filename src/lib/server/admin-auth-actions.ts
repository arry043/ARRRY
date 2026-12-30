'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import {
  getAdminAuthState,
  getSafeAdminRedirectPath,
} from '@/lib/server/admin-auth';
import {
  AUTH_RATE_LIMITS,
  checkOtpRequestRateLimit,
  checkOtpVerifyRateLimit,
  recordOtpVerifyFailure,
} from '@/lib/server/admin-rate-limit';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const OTP_FLOW_COOKIE = 'arrry_otp_flow';

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address.')
  .max(254, 'Email address is too long.');

const otpTokenSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Enter the 6-digit numeric verification code.');

export interface AuthActionState {
  status: 'idle' | 'error' | 'success';
  message?: string;
  retryAfterSeconds?: number;
}

export interface OtpFlowState {
  email: string;
  sentAt: number;
}

async function getClientIpFromHeaders(): Promise<string | null> {
  const hdrs = await headers();
  return hdrs.get('x-forwarded-for') ?? hdrs.get('x-real-ip');
}

export async function readOtpFlowCookie(): Promise<OtpFlowState | null> {
  const store = await cookies();
  const raw = store.get(OTP_FLOW_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { email?: unknown; sentAt?: unknown };
    if (typeof parsed.email !== 'string' || typeof parsed.sentAt !== 'number') {
      return null;
    }
    const validEmail = emailSchema.safeParse(parsed.email);
    if (!validEmail.success) return null;
    return { email: validEmail.data, sentAt: parsed.sentAt };
  } catch {
    return null;
  }
}

async function writeOtpFlowCookie(email: string, sentAt: number) {
  const store = await cookies();
  store.set(OTP_FLOW_COOKIE, JSON.stringify({ email, sentAt }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin',
    maxAge: 15 * 60,
  });
}

async function clearOtpFlowCookie() {
  const store = await cookies();
  store.delete({ name: OTP_FLOW_COOKIE, path: '/admin' });
}

export async function requestEmailOtpAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!getResourcesFeatureConfig().resourcesEnabled) {
    redirect('/admin/auth-error?reason=disabled');
  }

  const parsedEmail = emailSchema.safeParse(formData.get('email'));
  if (!parsedEmail.success) {
    return {
      status: 'error',
      message: parsedEmail.error.issues[0]?.message ?? 'Enter a valid email address.',
    };
  }

  const email = parsedEmail.data;
  const ip = await getClientIpFromHeaders();
  const rate = await checkOtpRequestRateLimit(email, ip);
  if (!rate.allowed) {
    logger.warn('Admin OTP request rate-limited');
    return {
      status: 'error',
      message: `Please wait ${rate.retryAfterSeconds} seconds before requesting another verification code.`,
      retryAfterSeconds: rate.retryAfterSeconds,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      status: 'error',
      message: 'Authentication service is currently unavailable.',
    };
  }

  try {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
      },
    });

    if (error) {
      const status = (error as { status?: number }).status;
      if (status && status >= 500) {
        logger.error('Supabase OTP request service error', { status });
        return {
          status: 'error',
          message: 'Authentication service is temporarily unavailable. Please try again shortly.',
        };
      }
      // Generic response: do not reveal whether the email belongs to the owner
      logger.info('OTP request processed with generic response');
    } else {
      logger.info('OTP request accepted');
    }
  } catch (err) {
    logger.error('OTP request exception', { error: err });
    return {
      status: 'error',
      message: 'Authentication service is temporarily unavailable.',
    };
  }

  await writeOtpFlowCookie(email, Date.now());
  redirect('/admin/verify-email');
}

export async function resendEmailOtpAction(
  _prev: AuthActionState,
): Promise<AuthActionState> {
  void _prev;
  const flow = await readOtpFlowCookie();
  if (!flow) {
    redirect('/admin/login');
  }

  const elapsedMs = Date.now() - flow.sentAt;
  if (elapsedMs < AUTH_RATE_LIMITS.otpResendCooldownMs) {
    const remaining = Math.ceil((AUTH_RATE_LIMITS.otpResendCooldownMs - elapsedMs) / 1000);
    return {
      status: 'error',
      message: `Please wait ${remaining} seconds before resending.`,
      retryAfterSeconds: remaining,
    };
  }

  const ip = await getClientIpFromHeaders();
  const rate = await checkOtpRequestRateLimit(flow.email, ip);
  if (!rate.allowed) {
    return {
      status: 'error',
      message: `Please wait ${rate.retryAfterSeconds} seconds before requesting another code.`,
      retryAfterSeconds: rate.retryAfterSeconds,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { status: 'error', message: 'Authentication service unavailable.' };
  }

  try {
    await supabase.auth.signInWithOtp({
      email: flow.email,
      options: { shouldCreateUser: false },
    });
    logger.info('OTP resend processed');
  } catch (err) {
    logger.error('OTP resend failed', { error: err });
    return { status: 'error', message: 'Unable to resend verification code.' };
  }

  await writeOtpFlowCookie(flow.email, Date.now());
  return {
    status: 'success',
    message: 'If this email is authorized, a new verification code has been sent.',
    retryAfterSeconds: Math.ceil(AUTH_RATE_LIMITS.otpResendCooldownMs / 1000),
  };
}

export async function verifyEmailOtpAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const flow = await readOtpFlowCookie();
  if (!flow) {
    redirect('/admin/login');
  }

  const parsedToken = otpTokenSchema.safeParse(formData.get('token'));
  if (!parsedToken.success) {
    return {
      status: 'error',
      message: parsedToken.error.issues[0]?.message ?? 'Enter the 6-digit verification code.',
    };
  }

  const verifyLimit = await checkOtpVerifyRateLimit(flow.email);
  if (!verifyLimit.allowed) {
    return {
      status: 'error',
      message: 'Too many failed verification attempts. Please request a new code later.',
      retryAfterSeconds: verifyLimit.retryAfterSeconds,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { status: 'error', message: 'Authentication service unavailable.' };
  }

  const { error } = await supabase.auth.verifyOtp({
    email: flow.email,
    token: parsedToken.data,
    type: 'email',
  });

  if (error) {
    await recordOtpVerifyFailure(flow.email);
    logger.warn('Email OTP verification failed');
    return {
      status: 'error',
      message: 'Invalid or expired verification code. Please check the code and try again.',
    };
  }

  await clearOtpFlowCookie();
  logger.info('Email OTP verification completed');

  const evaluation = await getAdminAuthState();
  if (
    evaluation.state === 'UNAUTHORIZED_USER' ||
    evaluation.state === 'OWNER_INACTIVE' ||
    evaluation.state === 'INVALID_AUTH_METHOD'
  ) {
    await supabase.auth.signOut({ scope: 'local' });
  } else if (evaluation.state === 'AUTHENTICATED_OWNER' && evaluation.supabase) {
    const { error: loginErr } = await evaluation.supabase.rpc('record_owner_login');
    if (loginErr) {
      logger.warn('Failed to update owner last_login_at', { error: loginErr });
    }
  }

  redirect(getSafeAdminRedirectPath(evaluation.state));
}

export async function clearOtpFlowAction() {
  await clearOtpFlowCookie();
  redirect('/admin/login');
}

export async function signOutAdminAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    try {
      await supabase.auth.signOut({ scope: 'local' });
      logger.info('Admin sign-out completed');
    } catch (err) {
      logger.error('Admin sign-out failed', { error: err });
    }
  }
  await clearOtpFlowCookie();
  redirect('/admin/login');
}
