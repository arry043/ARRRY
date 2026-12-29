'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import {
  signOutAdminAction,
  verifyMfaChallengeAction,
  type AuthActionState,
} from '@/lib/server/admin-auth-actions';

const initialState: AuthActionState = { status: 'idle' };

export function MfaVerifyForm() {
  const [state, formAction, isPending] = useActionState(
    verifyMfaChallengeAction,
    initialState,
  );
  const [code, setCode] = useState('');

  return (
    <div className="space-y-5">
      <form action={formAction} className="space-y-5" noValidate>
        <FormField
          id="mfa-verify-code"
          label="Authenticator code"
          required
          error={state.status === 'error' ? state.message : undefined}
        >
          <Input
            id="mfa-verify-code"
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
