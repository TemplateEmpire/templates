// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

const mocks = vi.hoisted(() => ({
  createCheckoutOrder: vi.fn(),
  rateLimitResponse: vi.fn(),
}));

vi.mock('@/lib/commerce/service', () => ({
  createCheckoutOrder: mocks.createCheckoutOrder,
}));

vi.mock('@/lib/rate-limit', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/rate-limit')>();
  return {
    ...actual,
    rateLimitResponse: mocks.rateLimitResponse,
  };
});

describe('store checkout route', () => {
  it('rate limits public checkout requests before creating orders', async () => {
    mocks.rateLimitResponse.mockResolvedValueOnce(NextResponse.json(
      { error: { code: 'RATE_LIMITED' } },
      { status: 429 },
    ));

    const { POST } = await import('@/app/api/store/checkout/route');
    const response = await POST(new NextRequest('http://localhost/api/store/checkout', {
      method: 'POST',
      body: JSON.stringify({ lines: [] }),
      headers: { 'content-type': 'application/json' },
    }));

    expect(response.status).toBe(429);
    expect(mocks.rateLimitResponse).toHaveBeenCalledWith(
      expect.any(NextRequest),
      expect.objectContaining({ limit: expect.any(Number), windowMs: expect.any(Number) }),
      'store:checkout',
    );
    expect(mocks.createCheckoutOrder).not.toHaveBeenCalled();
  });
});
