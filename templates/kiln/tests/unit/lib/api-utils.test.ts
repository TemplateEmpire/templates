// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import {
  getCorrelationId,
  handleApiError,
  jsonResponse,
  readJsonBody,
  readRawBody,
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

  it('reads valid bounded JSON request bodies', async () => {
    const request = new NextRequest('http://localhost:3000/api/test', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ok: true }),
    });

    await expect(readJsonBody(request)).resolves.toEqual({ ok: true });
  });

  it('rejects non-JSON request bodies before parsing', async () => {
    const request = new NextRequest('http://localhost:3000/api/test', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: 'not json',
    });

    await expect(readJsonBody(request)).rejects.toMatchObject({
      code: 'UNSUPPORTED_MEDIA_TYPE',
      statusCode: 415,
    });
  });

  it('rejects JSON request bodies above the configured byte limit', async () => {
    const request = new NextRequest('http://localhost:3000/api/test', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ value: 'too-large' }),
    });

    await expect(readJsonBody(request, 8)).rejects.toMatchObject({
      code: 'PAYLOAD_TOO_LARGE',
      statusCode: 413,
    });
  });

  it('rejects streamed JSON bodies above the byte limit without content-length', async () => {
    const encoder = new TextEncoder();
    const requestInit = {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(encoder.encode('{"value":"'));
          controller.enqueue(encoder.encode('too-large"}'));
          controller.close();
        },
      }),
      duplex: 'half',
    };
    const request = new NextRequest(
      'http://localhost:3000/api/test',
      requestInit as unknown as ConstructorParameters<typeof NextRequest>[1],
    );

    await expect(readJsonBody(request, 12)).rejects.toMatchObject({
      code: 'PAYLOAD_TOO_LARGE',
      statusCode: 413,
    });
  });

  it('reads raw bodies with a streamed byte cap', async () => {
    const request = new NextRequest('http://localhost:3000/api/webhook', {
      method: 'POST',
      headers: { 'content-length': '7' },
      body: 'payload',
    });

    await expect(readRawBody(request, 8, { requireContentLength: true })).resolves.toBe('payload');
  });

  it('rejects raw bodies without content-length when required', async () => {
    const request = new NextRequest('http://localhost:3000/api/webhook', {
      method: 'POST',
      body: 'payload',
    });

    await expect(readRawBody(request, 8, { requireContentLength: true })).rejects.toMatchObject({
      code: 'LENGTH_REQUIRED',
      statusCode: 411,
    });
  });

  it('rejects raw bodies above the streamed byte cap', async () => {
    const request = new NextRequest('http://localhost:3000/api/webhook', {
      method: 'POST',
      body: 'payload',
    });

    await expect(readRawBody(request, 4)).rejects.toMatchObject({
      code: 'PAYLOAD_TOO_LARGE',
      statusCode: 413,
    });
  });

  it('maps Zod validation errors to a 400 response with details', async () => {
    const parsed = z.object({ id: z.string().uuid() }).safeParse({ id: 'bad-value' });
    if (parsed.success) {
      throw new Error('Expected validation to fail');
    }

    const response = handleApiError(parsed.error, 'corr-456');
    const body = (await response.json()) as {
      error: {
        code: string;
        details?: Array<{ field: string; message: string }>;
        correlationId?: string;
      };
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
    const body = (await response.json()) as {
      error: { code: string; message: string; correlationId?: string };
    };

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
