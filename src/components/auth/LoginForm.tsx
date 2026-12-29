'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import {
  requestEmailOtpAction,
  type AuthActionState,
} from '@/lib/server/admin-auth-actions';

const initialState: AuthActionState = { status: 'idle' };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    requestEmailOtpAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormField
        id="admin-email"
        label="Email address"
        required
        error={state.status === 'error' ? state.message : undefined}
      >
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          required
          disabled={isPending}
          className="text-base"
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
        Send verification code
      </Button>
    </form>
  );
}
