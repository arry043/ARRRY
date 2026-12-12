import { describe, expect, it } from 'vitest';
import {
  ConfigurationError,
  ValidationError,
  toPublicErrorMessage,
} from '@/lib/errors';

describe('Application error handling', () => {
  it('exposes safe public message for ValidationError', () => {
    const err = new ValidationError('Invalid inquiry input.', {
      email: ['Invalid email'],
    });
    expect(err.statusCode).toBe(400);
    expect(toPublicErrorMessage(err)).toBe('Invalid inquiry input.');
  });

  it('hides internal details on ConfigurationError', () => {
    const err = new ConfigurationError('Missing RESEND_API_KEY in env');
    expect(err.statusCode).toBe(503);
    expect(toPublicErrorMessage(err)).toBe('This feature is not yet configured.');
  });

  it('never leaks raw Error messages to the client', () => {
    const raw = new Error('ENOENT: /internal/secret/path');
    expect(toPublicErrorMessage(raw)).toBe(
      'An unexpected error occurred. Please try again shortly.',
    );
  });
});
