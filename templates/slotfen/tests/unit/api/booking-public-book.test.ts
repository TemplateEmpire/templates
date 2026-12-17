// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

const mocks = vi.hoisted(() => ({
  checkRateLimit: vi.fn(),
  createBooking: vi.fn(),
  getClientIp: vi.fn(),
  rateLimitResponse: vi.fn(),
  validateRefreshToken: vi.fn(),
}));

vi.mock('@/lib/booking/service', async (importOriginal) => {
  const actual = await importOriginal() as typeof import('@/lib/booking/service');
  return {
    ...actual,
    createBooking: mocks.createBooking,
  };
});

vi.mock('@/lib/auth/session', () => ({
  validateRefreshToken: mocks.validateRefreshToken,
}));

vi.mock('@/lib/rate-limit', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/rate-limit')>();
  return {
    ...actual,
    checkRateLimit: mocks.checkRateLimit,
    getClientIp: mocks.getClientIp,
    rateLimitResponse: mocks.rateLimitResponse,
  };
});

describe('public booking route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getClientIp.mockReturnValue('127.0.0.1');
  });

  it('applies IP, email, and service-slot rate limits before creating bookings', async () => {
    mocks.rateLimitResponse.mockResolvedValueOnce(null);
    mocks.checkRateLimit.mockResolvedValue({ allowed: true, remaining: 9, resetMs: 60_000 });
    mocks.createBooking.mockResolvedValue({ id: 'bk_route', managementToken: 'token' });

    const { POST } = await import('@/app/api/bookings/public/book/route');
    const response = await POST(new NextRequest('http://localhost/api/bookings/public/book', {
      method: 'POST',
      body: JSON.stringify({
        serviceSlug: 'strategy-session',
        slotId: 'slot-123',
        customer: { name: 'Buyer Example', email: 'Buyer@Example.com', timezone: 'Europe/London' },
      }),
      headers: { 'content-type': 'application/json' },
    }));

    expect(response.status).toBe(201);
    expect(mocks.rateLimitResponse).toHaveBeenCalledWith(
      expect.any(NextRequest),
      expect.objectContaining({ limit: expect.any(Number), windowMs: expect.any(Number) }),
      'bookings:public:ip',
    );
    expect(mocks.checkRateLimit).toHaveBeenCalledWith(
      expect.stringMatching(/^bookings:public:email:[a-f0-9]{64}$/),
      expect.objectContaining({ limit: expect.any(Number), windowMs: expect.any(Number) }),
    );
    expect(mocks.checkRateLimit).toHaveBeenCalledWith(
      'bookings:public:slot:strategy-session:slot-123',
      expect.objectContaining({ limit: expect.any(Number), windowMs: expect.any(Number) }),
    );
    expect(mocks.createBooking).toHaveBeenCalled();
  });

  it('rejects when the email booking bucket is exhausted', async () => {
    mocks.rateLimitResponse.mockResolvedValueOnce(null);
    mocks.checkRateLimit.mockResolvedValueOnce({ allowed: false, remaining: 0, resetMs: 120_000 });

    const { POST } = await import('@/app/api/bookings/public/book/route');
    const response = await POST(new NextRequest('http://localhost/api/bookings/public/book', {
      method: 'POST',
      body: JSON.stringify({
        serviceSlug: 'strategy-session',
        slotId: 'slot-123',
        customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
      }),
      headers: { 'content-type': 'application/json' },
    }));
    const body = await response.json() as { error: { code: string } };

    expect(response.status).toBe(429);
    expect(body.error.code).toBe('RATE_LIMITED');
    expect(mocks.createBooking).not.toHaveBeenCalled();
  });

  it('short-circuits when the IP booking bucket is exhausted', async () => {
    mocks.rateLimitResponse.mockResolvedValueOnce(NextResponse.json(
      { error: { code: 'RATE_LIMITED' } },
      { status: 429 },
    ));

    const { POST } = await import('@/app/api/bookings/public/book/route');
    const response = await POST(new NextRequest('http://localhost/api/bookings/public/book', {
      method: 'POST',
      body: JSON.stringify({}),
    }));

    expect(response.status).toBe(429);
    expect(mocks.checkRateLimit).not.toHaveBeenCalled();
    expect(mocks.createBooking).not.toHaveBeenCalled();
  });

  it('skips the shared IP bucket when the client IP is unknown', async () => {
    mocks.getClientIp.mockReturnValueOnce('unknown');
    mocks.checkRateLimit.mockResolvedValue({ allowed: true, remaining: 9, resetMs: 60_000 });
    mocks.createBooking.mockResolvedValue({ id: 'bk_route', managementToken: 'token' });

    const { POST } = await import('@/app/api/bookings/public/book/route');
    const response = await POST(new NextRequest('http://localhost/api/bookings/public/book', {
      method: 'POST',
      body: JSON.stringify({
        serviceSlug: 'strategy-session',
        slotId: 'slot-123',
        customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
      }),
      headers: { 'content-type': 'application/json' },
    }));

    expect(response.status).toBe(201);
    expect(mocks.rateLimitResponse).not.toHaveBeenCalled();
    expect(mocks.checkRateLimit).toHaveBeenCalledWith(
      expect.stringMatching(/^bookings:public:email:[a-f0-9]{64}$/),
      expect.objectContaining({ limit: expect.any(Number), windowMs: expect.any(Number) }),
    );
  });
});
