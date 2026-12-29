'use client';

import { useActionState, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import {
  clearOtpFlowAction,
  resendEmailOtpAction,
  verifyEmailOtpAction,
  type AuthActionState,
} from '@/lib/server/admin-auth-actions';

const initialState: AuthActionState = { status: 'idle' };

export function OtpVerifyForm({
  initialCooldownSeconds,
}: {
  initialCooldownSeconds: number;
}) {
  const [verifyState, verifyAction, isVerifying] = useActionState(
    verifyEmailOtpAction,
    initialState,
  );
  const [resendState, resendAction, isResending] = useActionState(
    resendEmailOtpAction,
    initialState,
  );
  const [code, setCode] = useState('');
  const [cooldown, setCooldown] = useState(initialCooldownSeconds);

  useEffect(() => {
    if (resendState.retryAfterSeconds && resendState.retryAfterSeconds > 0) {
      setCooldown(resendState.retryAfterSeconds);
    }
  }, [resendState]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const formattedCooldown = `00:${String(cooldown).padStart(2, '0')}`;

  return (
    <div className="space-y-5">
      <form action={verifyAction} className="space-y-5" noValidate>
        <FormField
          id="otp-token"
          label="Verification code"
          required
          error={verifyState.status === 'error' ? verifyState.message : undefined}
        >
          <Input
            id="otp-token"
            name="token"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            onPaste={(e) => {
              const pasted = e.clipboardData
                .getData('text')
                .replace(/\D/g, '')
                .slice(0, 6);
              if (pasted) {
                e.preventDefault();
                setCode(pasted);
              }
            }}
            required
            disabled={isVerifying}
            className="text-center font-mono text-base tracking-[0.25em]"
            hasError={verifyState.status === 'error'}
          />
        </FormField>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isVerifying}
        >
          Verify email
        </Button>
      </form>

      {resendState.message && (
        <p
          role={resendState.status === 'error' ? 'alert' : 'status'}
          className={`text-xs ${
            resendState.status === 'error'
              ? 'text-[var(--color-danger)]'
              : 'text-[var(--color-primary)]'
          }`}
        >
          {resendState.message}
        </p>
      )}

      <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
        <form action={resendAction}>
          <Button
            type="submit"
            variant="outline"
            size="md"
            fullWidth
            disabled={cooldown > 0 || isResending}
            isLoading={isResending}
          >
            {cooldown > 0 ? `Resend code in ${formattedCooldown}` : 'Resend verification code'}
          </Button>
        </form>

        <form action={clearOtpFlowAction}>
          <Button type="submit" variant="ghost" size="sm" fullWidth>
            Use a different email
          </Button>
        </form>
      </div>
    </div>
  );
}
