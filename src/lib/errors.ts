export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'CONFIGURATION_ERROR'
  | 'NOT_FOUND'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly publicMessage: string;

  constructor(
    code: ErrorCode,
    publicMessage: string,
    statusCode = 500,
    internalMessage?: string,
  ) {
    super(internalMessage ?? publicMessage);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.publicMessage = publicMessage;
  }
}

export class ValidationError extends AppError {
  readonly fieldErrors?: Record<string, string[]>;

  constructor(
    publicMessage = 'Please check the submitted fields and try again.',
    fieldErrors?: Record<string, string[]>,
  ) {
    super('VALIDATION_ERROR', publicMessage, 400);
    this.name = 'ValidationError';
    this.fieldErrors = fieldErrors;
  }
}

export class ConfigurationError extends AppError {
  constructor(internalMessage: string) {
    super(
      'CONFIGURATION_ERROR',
      'This feature is not yet configured.',
      503,
      internalMessage,
    );
    this.name = 'ConfigurationError';
  }
}

export function toPublicErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.publicMessage;
  }
  return 'An unexpected error occurred. Please try again shortly.';
}
