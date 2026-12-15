// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { encodeConsentCookie } from '@/lib/compliance/consent';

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

vi.mock('@/lib/rate-limit', () => ({
  RATE_LIMITS: { analyticsTrack: { limit: 1000, windowMs: 60_000 } },
  rateLimitResponse: vi.fn(async () => null),
}));

vi.mock('@/lib/auth/get-session', () => ({
  getBrowserStreamSession: vi.fn(async (request: NextRequest) => {
    const authHeader = request.headers.get('authorization');
    return authHeader === 'Bearer valid-user-token' ? { userId: 'user-1', role: 'user' } : null;
  }),
}));

import { db } from '@/lib/db';

function acceptedConsentCookie(): string {
  return encodeConsentCookie({ analytics: true, marketing: false, source: 'banner' });
}

function trackRequest(body: unknown, options?: { consent?: boolean; headers?: HeadersInit }): NextRequest {
  const headers = new Headers(options?.headers);
  headers.set('content-type', 'application/json');
  if (options?.consent) {
    headers.set('cookie', `consent=${acceptedConsentCookie()}`);
  }

  return new NextRequest('http://localhost:3000/api/analytics/track', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
}

describe('POST /api/analytics/track', () => {
  beforeEach(async () => {
    await db.delete(schema.analyticsEvents);
    await db.delete(schema.users);
    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'analytics-user@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Analytics User',
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  });

  it('records a consented page-view event', async () => {
    const { POST } = await import('@/app/api/analytics/track/route');

    const response = await POST(trackRequest({
      pagePath: '/pricing',
      referrer: 'https://example.com',
      source: 'direct',
      sessionId: 'session-123',
      durationMs: 1200,
    }, { consent: true }));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toEqual({ tracked: true });

    const rows = await db
      .select()
      .from(schema.analyticsEvents)
      .where(eq(schema.analyticsEvents.pagePath, '/pricing'));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual(expect.objectContaining({
      eventType: 'page_view',
      source: 'direct',
      sessionId: 'session-123',
      durationMs: 1200,
      userId: null,
    }));
  });

  it('strips query strings and hashes before storing page paths and referrers', async () => {
    const { POST } = await import('@/app/api/analytics/track/route');

    await POST(trackRequest({
      pagePath: '/reset-password?token=secret#form',
      referrer: 'https://example.com/verify-email?token=also-secret#cta',
      sessionId: 'session-redacted',
    }, { consent: true }));

    const rows = await db
      .select()
      .from(schema.analyticsEvents)
      .where(eq(schema.analyticsEvents.sessionId, 'session-redacted'));

    expect(rows[0]?.pagePath).toBe('/reset-password');
    expect(rows[0]?.referrer).toBe('https://example.com/verify-email');
  });

  it('attaches the user id when a valid bearer token is present', async () => {
    const { POST } = await import('@/app/api/analytics/track/route');

    await POST(trackRequest({
      pagePath: '/dashboard',
      sessionId: 'session-456',
    }, {
      consent: true,
      headers: { authorization: 'Bearer valid-user-token' },
    }));

    const rows = await db
      .select()
      .from(schema.analyticsEvents)
      .where(eq(schema.analyticsEvents.pagePath, '/dashboard'));
    expect(rows[0]?.userId).toBe('user-1');
  });

  it('does not record events before analytics consent', async () => {
    const { POST } = await import('@/app/api/analytics/track/route');

    const response = await POST(trackRequest({
      pagePath: '/pricing',
      sessionId: 'session-123',
    }));
    const body = await response.json();

    expect(response.status).toBe(202);
    expect(body.data).toEqual({ tracked: false, reason: 'consent_denied' });
    const rows = await db.select().from(schema.analyticsEvents);
    expect(rows).toHaveLength(0);
  });

  it('rejects invalid consented payloads', async () => {
    const { POST } = await import('@/app/api/analytics/track/route');

    const response = await POST(trackRequest({ pagePath: '/pricing' }, { consent: true }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });
});
