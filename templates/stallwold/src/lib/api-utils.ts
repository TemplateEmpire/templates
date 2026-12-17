import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError, ValidationError } from './errors';
import { logger } from './logger';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Throws ValidationError if value is not a valid UUID. */
export function validateUUID(value: string, field = 'id'): void {
  if (!UUID_RE.test(value)) {
    throw new ValidationError([{ field, message: 'Must be a valid UUID' }]);
  }
}

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
    correlationId?: string;
  };
}

/**
 * Extract correlation ID from request headers (injected by middleware).
 */
export function getCorrelationId(request: NextRequest): string | undefined {
  return request.headers.get('x-correlation-id') ?? undefined;
}

export function handleApiError(
  error: unknown,
  requestOrCorrelationId?: NextRequest | string,
): NextResponse<ErrorResponse> {
  const correlationId =
    typeof requestOrCorrelationId === 'string'
      ? requestOrCorrelationId
      : requestOrCorrelationId?.headers.get('x-correlation-id') ?? undefined;
  // Malformed JSON body from request.json()
  if (error instanceof SyntaxError && error.message.includes('JSON')) {
    return NextResponse.json(
      {
        error: {
          code: 'INVALID_JSON',
          message: 'Request body must be valid JSON',
          correlationId,
        },
      },
      { status: 400 },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Input validation failed',
          details: error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
          correlationId,
        },
      },
      { status: 400 },
    );
  }

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
          correlationId,
        },
      },
      { status: error.statusCode },
    );
  }

  // Unknown error — log it, don't expose details
  logger.error(
    { err: error, correlationId },
    'Unhandled API error',
  );

  return NextResponse.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
        correlationId,
      },
    },
    { status: 500 },
  );
}

export function jsonResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

/**
 * Delay response to prevent timing side-channel attacks on anti-enumeration routes.
 * Ensures response takes at least `minMs` (default 200ms) regardless of code path,
 * so an attacker can't distinguish "user exists" from "user doesn't exist" by timing.
 */
export async function timingSafeResponse<T>(
  startTime: number,
  data: T,
  minMs = 200,
  status = 200,
): Promise<NextResponse> {
  const elapsed = Date.now() - startTime;
  const remainingMs = minMs - elapsed;
  if (remainingMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, remainingMs + 1));
  }
  return NextResponse.json({ data }, { status });
}
