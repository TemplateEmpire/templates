// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import {
  getCorrelationId,
  handleApiError,
  jsonResponse,
  timingSafeResponse,
  validateUUID,
} from '@/lib/api-utils';

vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
  },
}));

describe('api utils', () => {
  it('extracts the correlation id from request headers', async () => {
    const request = new NextRequest('http://localhost:3000/api/test', {
      headers: { 'x-correlation-id': 'corr-123' },
    });

    expect(getCorrelationId(request)).toBe('corr-123');
  });

  it('accepts valid UUID values', async () => {
    expect(() => validateUUID('123e4567-e89b-12d3-a456-426614174000')).not.toThrow();
  });

  it('rejects invalid UUID values', async () => {
    expect(() => validateUUID('not-a-uuid')).toThrow('Input validation failed');
  });

  it('maps malformed JSON syntax errors to a 400 response', async () => {
    const response = handleApiError(new SyntaxError('Unexpected token in JSON at position 1'));
    const body = (await response.json()) as { error: { code: string; message: string } };

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('INVALID_JSON');
  });

  it('maps Zod validation errors to a 400 response with details', async () => {
    const parsed = z.object({ id: z.string().uuid() }).safeParse({ id: 'bad-value' });
    if (parsed.success) {
      throw new Error('Expected validation to fail');
    }

    const response = handleApiError(parsed.error, 'corr-456');
    const body = (await response.json()) as {
      error: { code: string; details?: Array<{ field: string; message: string }>; correlationId?: string };
    };

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.correlationId).toBe('corr-456');
    expect(body.error.details).toEqual([
      {
        field: 'id',
        message: 'Invalid UUID',
      },
    ]);
  });

  it('maps AppError instances to their configured status code', async () => {
    const request = new NextRequest('http://localhost:3000/api/test', {
      headers: { 'x-correlation-id': 'corr-789' },
    });
    const response = handleApiError(new AppError('NOPE', 'Nope', 418), request);
    const body = (await response.json()) as { error: { code: string; message: string; correlationId?: string } };

    expect(response.status).toBe(418);
    expect(body.error).toEqual({
      code: 'NOPE',
      message: 'Nope',
      correlationId: 'corr-789',
    });
  });

  it('hides internal details for unknown errors', async () => {
    const response = handleApiError(new Error('boom'));
    const body = (await response.json()) as { error: { code: string; message: string } };

    expect(response.status).toBe(500);
    expect(body.error.code).toBe('INTERNAL_ERROR');
    expect(body.error.message).toBe('An unexpected error occurred');
  });

  it('creates success responses with a data envelope', async () => {
    const response = jsonResponse({ ok: true }, 201);
    const body = (await response.json()) as { data: { ok: boolean } };

    expect(response.status).toBe(201);
    expect(body.data.ok).toBe(true);
  });

  it('waits for the minimum timing-safe duration before responding', async () => {
    const startedAt = Date.now();
    const response = await timingSafeResponse(startedAt, { ok: true }, 5, 202);
    const body = (await response.json()) as { data: { ok: boolean } };

    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(5);
    expect(response.status).toBe(202);
    expect(body.data.ok).toBe(true);
  });
});

