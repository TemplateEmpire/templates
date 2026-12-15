import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError, ValidationError } from './errors';
import { logger } from './logger';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const JSON_CONTENT_TYPE_RE = /(^application\/json\b|\+json\b)/i;
export const DEFAULT_JSON_BODY_LIMIT_BYTES = 64 * 1024;
export const DEFAULT_RAW_BODY_LIMIT_BYTES = 256 * 1024;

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

/**
 * Read and parse a bounded JSON request body.
 *
 * NextRequest.json()/text() buffers the whole body before callers can enforce
 * a limit. This helper delegates to the streamed raw-body reader first, giving
 * every JSON endpoint a single fail-closed body-size contract even when the
 * client omits Content-Length.
 */
export async function readJsonBody(
  request: NextRequest,
  maxBytes = DEFAULT_JSON_BODY_LIMIT_BYTES,
): Promise<unknown> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!JSON_CONTENT_TYPE_RE.test(contentType)) {
    throw new AppError('UNSUPPORTED_MEDIA_TYPE', 'Request body must use application/json', 415);
  }

  const rawBody = await readRawBody(request, maxBytes);
  return JSON.parse(rawBody) as unknown;
}

export async function readRawBody(
  request: NextRequest,
  maxBytes = DEFAULT_RAW_BODY_LIMIT_BYTES,
  options: { requireContentLength?: boolean } = {},
): Promise<string> {
  const contentLength = request.headers.get('content-length');
  if (!contentLength) {
    if (options.requireContentLength) {
      throw new AppError('LENGTH_REQUIRED', 'Content-Length header is required', 411);
    }
  } else {
    const parsedLength = Number(contentLength);
    if (!Number.isFinite(parsedLength) || parsedLength < 0) {
      throw new AppError(
        'INVALID_CONTENT_LENGTH',
        'Content-Length must be a valid byte count',
        400,
      );
    }
    if (parsedLength > maxBytes) {
      throw new AppError(
        'PAYLOAD_TOO_LARGE',
        `Request body must be ${maxBytes} bytes or less`,
        413,
      );
    }
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return '';
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      throw new AppError(
        'PAYLOAD_TOO_LARGE',
        `Request body must be ${maxBytes} bytes or less`,
        413,
      );
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(body);
}

export function handleApiError(
  error: unknown,
  requestOrCorrelationId?: NextRequest | string,
): NextResponse<ErrorResponse> {
  const correlationId =
    typeof requestOrCorrelationId === 'string'
      ? requestOrCorrelationId
      : (requestOrCorrelationId?.headers.get('x-correlation-id') ?? undefined);
  // Malformed JSON body from readJsonBody()/JSON.parse().
  if (error instanceof SyntaxError) {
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
  logger.error({ err: error, correlationId }, 'Unhandled API error');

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
