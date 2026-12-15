import { describe, it, expect, beforeEach, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  rateLimitResponse: vi.fn(),
  loggerInfo: vi.fn(),
}));

vi.mock('@/lib/rate-limit', () => ({
  RATE_LIMITS: { cspReport: { limit: 120, windowMs: 60_000 } },
  rateLimitResponse: mocks.rateLimitResponse,
  getClientIp: () => '127.0.0.1',
}));

vi.mock('@/lib/logger', () => ({
  logger: { info: mocks.loggerInfo },
}));

import { POST } from '@/app/api/csp-report/route';

function request(body: string, headers?: HeadersInit): Request {
  return new Request('http://localhost/api/csp-report', {
    method: 'POST',
    headers,
    body,
  });
}

describe('csp report endpoint', () => {
  beforeEach(() => {
    mocks.rateLimitResponse.mockResolvedValue(null);
    mocks.loggerInfo.mockClear();
  });

  it('accepts a bounded report and logs sanitized structured data', async () => {
    const response = await POST(
      request(
        JSON.stringify({
          'csp-report': {
            blockedURI: 'https://cdn.example.com/script.js?token=secret#frag',
            documentURI: 'https://app.example.com/dashboard?session=secret#top',
            sourceFile: 'inline',
          },
        }),
      ) as never,
    );

    expect(response.status).toBe(204);
    expect(mocks.rateLimitResponse).toHaveBeenCalled();
    expect(mocks.loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        report: {
          'csp-report': {
            blockedURI: 'https://cdn.example.com/script.js',
            documentURI: 'https://app.example.com/dashboard',
            sourceFile: 'inline',
          },
        },
        ipAddress: '127.0.0.1',
      }),
      'csp: violation report received',
    );
  });

  it('does not log raw malformed report bodies', async () => {
    const response = await POST(request('{not json') as never);

    expect(response.status).toBe(204);
    expect(mocks.loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        report: { malformed: true, byteLength: 9 },
      }),
      'csp: violation report received',
    );
  });

  it('rejects oversized reports before reading when content-length is present', async () => {
    const response = await POST(request('x', { 'content-length': String(17 * 1024) }) as never);
    const body = await response.json();

    expect(response.status).toBe(413);
    expect(body.error.code).toBe('REPORT_TOO_LARGE');
  });

  it('rejects oversized streamed reports without trusting content-length', async () => {
    const response = await POST(request('x'.repeat(17 * 1024)) as never);
    const body = await response.json();

    expect(response.status).toBe(413);
    expect(body.error.code).toBe('REPORT_TOO_LARGE');
  });

  it('returns the rate-limit response when the endpoint is throttled', async () => {
    mocks.rateLimitResponse.mockResolvedValueOnce(new Response('limited', { status: 429 }));

    const response = await POST(request('{}') as never);

    expect(response.status).toBe(429);
  });
});
