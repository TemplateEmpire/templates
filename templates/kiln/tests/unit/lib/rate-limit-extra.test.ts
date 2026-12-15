// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });

  return { db: testDb };
});

import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

async function loadRateLimitModule() {
  vi.resetModules();
  return import('@/lib/rate-limit');
}

describe('rate limit additional coverage', () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('uses relaxed presets in development', async () => {
    vi.stubEnv('NODE_ENV', 'development');

    const { RATE_LIMITS } = await loadRateLimitModule();

    expect(RATE_LIMITS.auth.limit).toBe(1000);
    expect(RATE_LIMITS.passwordReset.limit).toBe(50);
    expect(RATE_LIMITS.general.limit).toBe(1000);
    expect(RATE_LIMITS.analyticsExport.limit).toBe(50);
  });

  it('falls back to the in-memory store when the database transaction fails', async () => {
    const { checkRateLimit } = await loadRateLimitModule();
    vi.spyOn(db, 'transaction').mockImplementation((() => {
      throw new Error('database unavailable');
    }) as typeof db.transaction);

    const config = { limit: 1, windowMs: 60_000 };
    const first = await checkRateLimit('memory-fallback', config);
    const second = await checkRateLimit('memory-fallback', config);

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(false);
    expect(second.resetMs).toBeGreaterThanOrEqual(0);
  });

  it('trusts the Cloudflare client IP header when Cloudflare metadata is present', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const { rateLimitResponse } = await loadRateLimitModule();
    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: {
        'cf-connecting-ip': '1.1.1.1',
        'cf-ray': 'abc123-LHR',
      },
    });

    expect(await rateLimitResponse(request, { limit: 1, windowMs: 60_000 }, 'cf')).toBeNull();
    expect((await rateLimitResponse(request, { limit: 1, windowMs: 60_000 }, 'cf'))?.status).toBe(429);
  });

  it('trusts x-real-ip before forwarded headers when Vercel metadata is present', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const { rateLimitResponse } = await loadRateLimitModule();
    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: {
        'x-vercel-id': 'fra1::abc123',
        'x-real-ip': '2.2.2.2',
        'x-forwarded-for': '9.9.9.9',
      },
    });

    expect(await rateLimitResponse(request, { limit: 1, windowMs: 60_000 }, 'real')).toBeNull();
    expect((await rateLimitResponse(request, { limit: 1, windowMs: 60_000 }, 'real'))?.status).toBe(429);
  });

  it('trusts forwarded headers only when proxy trust is explicitly configured', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const { rateLimitResponse } = await loadRateLimitModule();
    const forwardedRequest = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: {
        'x-vercel-id': 'fra1::abc123',
        'x-forwarded-for': '3.3.3.3, 10.0.0.1',
      },
    });

    expect(await rateLimitResponse(forwardedRequest, { limit: 1, windowMs: 60_000 }, 'proxy')).toBeNull();
    expect((await rateLimitResponse(forwardedRequest, { limit: 1, windowMs: 60_000 }, 'proxy'))?.status).toBe(429);
  });

  it('trusts generic proxy headers only when explicitly configured', async () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const { rateLimitResponse } = await loadRateLimitModule();
    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: {
        'x-real-ip': '8.8.8.8',
        'x-forwarded-for': '9.9.9.9',
      },
    });

    expect(await rateLimitResponse(request, { limit: 1, windowMs: 60_000 }, 'trusted-generic')).toBeNull();
    expect((await rateLimitResponse(request, { limit: 1, windowMs: 60_000 }, 'trusted-generic'))?.status).toBe(429);
  });

  it('treats untrusted forwarded headers as unknown clients', async () => {
    const { rateLimitResponse } = await loadRateLimitModule();
    const firstRequest = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: { 'x-forwarded-for': '4.4.4.4' },
    });
    const secondRequest = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: { 'x-forwarded-for': '5.5.5.5' },
    });

    expect(await rateLimitResponse(firstRequest, { limit: 1, windowMs: 60_000 }, 'unknown')).toBeNull();
    expect((await rateLimitResponse(secondRequest, { limit: 1, windowMs: 60_000 }, 'unknown'))?.status).toBe(429);
  });

  it('separates direct clients by anonymous browser fingerprint', async () => {
    const { rateLimitResponse } = await loadRateLimitModule();
    const firstRequest = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: { 'user-agent': 'TestBrowser/1' },
    });
    const secondRequest = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: { 'user-agent': 'TestBrowser/2' },
    });

    expect(await rateLimitResponse(firstRequest, { limit: 1, windowMs: 60_000 }, 'direct')).toBeNull();
    expect(await rateLimitResponse(secondRequest, { limit: 1, windowMs: 60_000 }, 'direct')).toBeNull();
  });

  it('does not trust direct Cloudflare or real-IP spoofing headers', async () => {
    const { rateLimitResponse } = await loadRateLimitModule();
    const firstRequest = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: { 'cf-connecting-ip': '6.6.6.6' },
    });
    const secondRequest = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: { 'x-real-ip': '7.7.7.7' },
    });

    expect(await rateLimitResponse(firstRequest, { limit: 1, windowMs: 60_000 }, 'direct')).toBeNull();
    expect((await rateLimitResponse(secondRequest, { limit: 1, windowMs: 60_000 }, 'direct'))?.status).toBe(429);
  });

  it('does not trust spoofed provider markers unless proxy trust is enabled', async () => {
    const { getClientIp } = await loadRateLimitModule();
    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      headers: {
        'cf-ray': 'spoofed-LHR',
        'cf-connecting-ip': '6.6.6.6',
        'x-vercel-id': 'fra1::spoofed',
        'x-real-ip': '7.7.7.7',
      },
    });

    expect(getClientIp(request)).toBe('unknown');
  });
});
