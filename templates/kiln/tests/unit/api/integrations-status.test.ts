// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/auth/get-session', () => ({
  requireSession: vi.fn(async () => ({ userId: 'user-1', role: 'user' })),
}));

vi.mock('@/lib/rate-limit', () => ({
  RATE_LIMITS: { general: { limit: 100, windowMs: 60_000 } },
  rateLimitResponse: vi.fn(async () => null),
}));

const envKeys = [
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'STRIPE_PRICE_ID_PRO_MONTHLY',
  'STRIPE_PRICE_ID_PRO_ANNUAL',
  'STRIPE_PRICE_ID_BUSINESS_MONTHLY',
  'STRIPE_PRICE_ID_BUSINESS_ANNUAL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET',
  'SMTP_HOST',
  'SMTP_FROM',
  'SMTP_USER',
  'SMTP_PASS',
] as const;

function request(): NextRequest {
  return new NextRequest('http://localhost:3000/api/integrations/status');
}

describe('GET /api/integrations/status', () => {
  afterEach(() => {
    for (const key of envKeys) {
      delete process.env[key];
    }
  });

  it('reports environment readiness as configured rather than user-connected', async () => {
    const { GET } = await import('@/app/api/integrations/status/route');
    const response = await GET(request());
    const body = await response.json();

    expect(body.data.integrations).toEqual([
      { name: 'stripe', label: 'Stripe', configured: false },
      { name: 'google', label: 'Google', configured: false },
      { name: 'github', label: 'GitHub', configured: false },
      { name: 'smtp', label: 'Email (SMTP)', configured: false },
    ]);
    expect(body.data.integrations[0]).not.toHaveProperty('connected');
  });

  it('marks services configured only when their required credentials exist', async () => {
    process.env.GOOGLE_CLIENT_ID = 'google-client';
    process.env.GOOGLE_CLIENT_SECRET = 'google-secret';
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_FROM = 'noreply@example.com';
    process.env.SMTP_USER = 'smtp-user';
    process.env.SMTP_PASS = 'smtp-pass';

    const { GET } = await import('@/app/api/integrations/status/route');
    const response = await GET(request());
    const body = await response.json();

    expect(body.data.integrations).toEqual(
      expect.arrayContaining([
        { name: 'google', label: 'Google', configured: true },
        { name: 'smtp', label: 'Email (SMTP)', configured: true },
        { name: 'github', label: 'GitHub', configured: false },
      ]),
    );
  });
});
