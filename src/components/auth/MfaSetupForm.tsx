'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import {
  signOutAdminAction,
  verifyMfaSetupAction,
  type AuthActionState,
} from '@/lib/server/admin-auth-actions';

const initialState: AuthActionState = { status: 'idle' };

export function MfaSetupForm({
  factorId,
  qrCodeDataUrl,
  manualSecret,
}: {
  factorId: string;
  qrCodeDataUrl: string;
  manualSecret: string;
}) {
  const [state, formAction, isPending] = useActionState(
    verifyMfaSetupAction,
    initialState,
  );
  const [showSecret, setShowSecret] = useState(false);
  const [code, setCode] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4">
        <div className="rounded-[var(--radius-sm)] bg-white p-2 shadow-[var(--shadow-card)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrCodeDataUrl}
            alt="Scan this QR code with your authenticator app"
            width={180}
            height={180}
            className="h-[180px] w-[180px]"
          />
        </div>

        <p className="mt-3 text-xs text-[var(--color-muted)]">
          Can&apos;t scan the QR code?
        </p>
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={() => setShowSecret((prev) => !prev)}
          aria-expanded={showSecret}
          className="mt-1 text-xs"
        >
          {showSecret ? 'Hide manual setup key' : 'Reveal manual setup key'}
        </Button>

        {showSecret && (
          <code className="mt-2 block w-full break-all rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-3 py-2 text-center font-mono text-xs text-[var(--color-charcoal)]">
            {manualSecret}
          </code>
        )}
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="factorId" value={factorId} />
        <FormField
          id="mfa-setup-code"
          label="Authenticator code"
          required
          error={state.status === 'error' ? state.message : undefined}
        >
          <Input
            id="mfa-setup-code"
            name="code"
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
            disabled={isPending}
            className="text-center font-mono text-base tracking-[0.25em]"
            hasError={state.status === 'error'}
          />
        </FormField>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isPending}
        >
          Verify and continue
        </Button>
      </form>

      <form action={signOutAdminAction} className="border-t border-[var(--color-border)] pt-3">
        <Button type="submit" variant="ghost" size="sm" fullWidth>
          Sign out
        </Button>
      </form>
    </div>
  );
}
