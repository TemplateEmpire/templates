// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';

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

import {
  checkRateLimit,
  clearRateLimitStore,
  resetRateLimit,
  rateLimitResponse,
  rateLimitSubjectResponse,
  rateLimitUserResponse,
  RATE_LIMITS,
  getClientIp,
} from '@/lib/rate-limit';
import { hashRateLimitUserId } from '@/lib/rate-limit-keys';
import { db } from '@/lib/db';
import { rateLimits } from '@/lib/db/schema';
import { NextRequest } from 'next/server';

describe('rate limiting', () => {
  beforeEach(async () => {
    delete process.env.TRUST_PROXY_HEADERS;
    await clearRateLimitStore();
  });

  describe('checkRateLimit', () => {
    it('allows requests within the limit', async () => {
      const config = { limit: 3, windowMs: 60_000 };

      const r1 = await checkRateLimit('test-key', config);
      expect(r1.allowed).toBe(true);
      expect(r1.remaining).toBe(2);

      const r2 = await checkRateLimit('test-key', config);
      expect(r2.allowed).toBe(true);
      expect(r2.remaining).toBe(1);

      const r3 = await checkRateLimit('test-key', config);
      expect(r3.allowed).toBe(true);
      expect(r3.remaining).toBe(0);
    });

    it('blocks requests over the limit', async () => {
      const config = { limit: 2, windowMs: 60_000 };

      await checkRateLimit('block-key', config);
      await checkRateLimit('block-key', config);

      const r3 = await checkRateLimit('block-key', config);
      expect(r3.allowed).toBe(false);
      expect(r3.remaining).toBe(0);
      expect(r3.resetMs).toBeGreaterThan(0);
    });

    it('isolates different keys', async () => {
      const config = { limit: 1, windowMs: 60_000 };

      await checkRateLimit('key-a', config);
      const resultA = await checkRateLimit('key-a', config);
      expect(resultA.allowed).toBe(false);

      const resultB = await checkRateLimit('key-b', config);
      expect(resultB.allowed).toBe(true);
    });

    it('allows requests after window expires', async () => {
      const config = { limit: 1, windowMs: 1 }; // 1ms window

      await checkRateLimit('expire-key', config);

      // Wait for window to expire
      const start = Date.now();
      while (Date.now() - start < 5) {
        // busy-wait a few ms
      }

      const result = await checkRateLimit('expire-key', config);
      expect(result.allowed).toBe(true);
    });
  });

  describe('resetRateLimit', () => {
    it('clears limit for a specific key', async () => {
      const config = { limit: 1, windowMs: 60_000 };

      await checkRateLimit('reset-key', config);
      const blocked = await checkRateLimit('reset-key', config);
      expect(blocked.allowed).toBe(false);

      await resetRateLimit('reset-key');
      const afterReset = await checkRateLimit('reset-key', config);
      expect(afterReset.allowed).toBe(true);
    });
  });

  describe('rateLimitResponse', () => {
    it('returns null when within limit', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        headers: { 'x-forwarded-for': '1.2.3.4' },
      });

      const response = await rateLimitResponse(request, { limit: 5, windowMs: 60_000 }, 'auth');
      expect(response).toBeNull();
    });

    it('returns 429 response when limit exceeded', async () => {
      const config = { limit: 1, windowMs: 60_000 };

      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        headers: { 'x-forwarded-for': '5.6.7.8' },
      });

      await rateLimitResponse(request, config, 'auth');
      const response = await rateLimitResponse(request, config, 'auth');

      expect(response).not.toBeNull();
      expect(response!.status).toBe(429);
      expect(response!.headers.get('Retry-After')).toBeDefined();
      expect(response!.headers.get('X-RateLimit-Limit')).toBe('1');
      expect(response!.headers.get('X-RateLimit-Remaining')).toBe('0');
    });
  });

  describe('rateLimitSubjectResponse', () => {
    it('limits repeated normalized subjects independently from request headers', async () => {
      const config = { limit: 1, windowMs: 60_000 };

      await rateLimitSubjectResponse(' Admin@Example.com ', config, 'auth:login');
      const response = await rateLimitSubjectResponse('admin@example.com', config, 'auth:login');

      expect(response).not.toBeNull();
      expect(response!.status).toBe(429);
    });
  });

  describe('rateLimitUserResponse', () => {
    it('limits by a hashed user id so DSAR can recover rows without retaining raw ids', async () => {
      const config = { limit: 1, windowMs: 60_000 };

      await rateLimitUserResponse(' user-123 ', config, 'account:export');
      const response = await rateLimitUserResponse('user-123', config, 'account:export');
      const otherUser = await rateLimitUserResponse('user-456', config, 'account:export');

      expect(response).not.toBeNull();
      expect(response!.status).toBe(429);
      expect(otherUser).toBeNull();

      const rows = await db.select().from(rateLimits);
      expect(rows.map((row) => row.key)).toContain(
        `account:export:user:${hashRateLimitUserId('user-123')}`,
      );
      expect(JSON.stringify(rows)).not.toContain(':user:user-123');
    });
  });

  describe('getClientIp', () => {
    it('does not trust spoofable direct proxy headers without a platform marker', () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        headers: {
          'cf-connecting-ip': '203.0.113.10',
          'x-real-ip': '203.0.113.11',
          'x-forwarded-for': '203.0.113.12',
        },
      });

      expect(getClientIp(request)).toBe('unknown');
    });

    it('trusts Cloudflare IP headers only when proxy trust and Cloudflare marker are present', () => {
      process.env.TRUST_PROXY_HEADERS = 'true';
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        headers: {
          'cf-ray': 'abc-LHR',
          'cf-connecting-ip': '203.0.113.10',
        },
      });

      expect(getClientIp(request)).toBe('203.0.113.10');
    });

    it('trusts Vercel forwarded headers when proxy trust and the Vercel marker are present', () => {
      process.env.TRUST_PROXY_HEADERS = 'true';
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        headers: {
          'x-vercel-id': 'lhr1::abc',
          'x-forwarded-for': '203.0.113.12, 10.0.0.1',
        },
      });

      expect(getClientIp(request)).toBe('203.0.113.12');
    });
  });

  describe('RATE_LIMITS presets', () => {
    it('has correct auth preset', async () => {
      expect(RATE_LIMITS.auth.limit).toBe(5);
      expect(RATE_LIMITS.auth.windowMs).toBe(15 * 60 * 1000);
    });

    it('has correct password reset preset', async () => {
      expect(RATE_LIMITS.passwordReset.limit).toBe(3);
      expect(RATE_LIMITS.passwordReset.windowMs).toBe(60 * 60 * 1000);
    });

    it('has correct general preset', async () => {
      expect(RATE_LIMITS.general.limit).toBe(100);
      expect(RATE_LIMITS.general.windowMs).toBe(15 * 60 * 1000);
    });
  });
});
