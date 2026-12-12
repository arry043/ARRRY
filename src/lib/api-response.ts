import { NextResponse } from 'next/server';
import { AppError, ValidationError, toPublicErrorMessage } from '@/lib/errors';
import { logger } from '@/lib/logger';

export interface ApiSuccessBody<T> {
  ok: true;
  data: T;
}

export interface ApiErrorBody {
  ok: false;
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
}

export function apiOk<T>(data: T, status = 200) {
  return NextResponse.json<ApiSuccessBody<T>>({ ok: true, data }, { status });
}

export function apiError(error: unknown) {
  if (error instanceof ValidationError) {
    return NextResponse.json<ApiErrorBody>(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.publicMessage,
          fieldErrors: error.fieldErrors,
        },
      },
      { status: error.statusCode },
    );
  }

  if (error instanceof AppError) {
    logger.warn('Handled application error', {
      code: error.code,
      statusCode: error.statusCode,
    });
    return NextResponse.json<ApiErrorBody>(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.publicMessage,
        },
      },
      { status: error.statusCode },
    );
  }

  logger.error('Unhandled server error', { error });
  return NextResponse.json<ApiErrorBody>(
    {
      ok: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: toPublicErrorMessage(error),
      },
    },
    { status: 500 },
  );
}
