// @vitest-environment node
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { signAccessToken } from '@/lib/auth/jwt';
import { hashToken } from '@/lib/auth/hash';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const { resolve } = await import('node:path');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: resolve(process.cwd(), 'src/lib/db/migrations') });

  return { db: testDb };
});

import { db } from '@/lib/db';
import { getSession, requireSession, requireVerifiedSession } from '@/lib/auth/get-session';

function makeRequest(authHeader?: string): NextRequest {
  const headers = new Headers();
  if (authHeader) {
    headers.set('authorization', authHeader);
  }
  return new NextRequest('http://localhost:3000/api/test', { headers });
}

beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'user-123',
        email: 'user@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'User',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'admin-1',
        email: 'admin@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Admin',
        role: 'admin',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'verified-1',
        email: 'verified@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Verified',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'unverified-1',
        email: 'unverified@example.com',
        emailVerified: false,
        passwordHash: 'hash',
        name: 'Unverified',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
});

describe('getSession', () => {
  it('returns null when no Authorization header', async () => {
    const request = makeRequest();
    const session = await getSession(request);
    expect(session).toBeNull();
  });

  it('returns null when Authorization header is not Bearer', async () => {
    const request = makeRequest('Basic abc123');
    const session = await getSession(request);
    expect(session).toBeNull();
  });

  it('returns null when Bearer token is empty', async () => {
    const request = makeRequest('Bearer ');
    const session = await getSession(request);
    expect(session).toBeNull();
  });

  it('returns null when token is invalid', async () => {
    const request = makeRequest('Bearer invalid-token');
    const session = await getSession(request);
    expect(session).toBeNull();
  });

  it('returns session user for valid token', async () => {
    const token = await signAccessToken({
      userId: 'user-123',
      role: 'user',
      emailVerified: true,
    });

    const request = makeRequest(`Bearer ${token}`);
    const session = await getSession(request);

    expect(session).toEqual({
      userId: 'user-123',
      role: 'user',
      emailVerified: true,
      authMethod: 'access_token',
    });
  });

  it('rejects a valid access token when its backing session has been revoked', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.sessions).values({
      id: 'session-123',
      userId: 'user-123',
      tokenHash: hashToken('refresh-token'),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      createdAt: now,
    });

    const token = await signAccessToken({
      userId: 'user-123',
      role: 'user',
      emailVerified: true,
      sessionId: 'session-123',
    });

    expect(await getSession(makeRequest(`Bearer ${token}`))).toEqual({
      userId: 'user-123',
      role: 'user',
      emailVerified: true,
      sessionId: 'session-123',
      authMethod: 'access_token',
    });

    await db.delete(schema.sessions).where(eq(schema.sessions.id, 'session-123'));

    expect(await getSession(makeRequest(`Bearer ${token}`))).toBeNull();
  });

  it('returns null for a valid token when the user is soft-deleted', async () => {
    const token = await signAccessToken({
      userId: 'user-123',
      role: 'user',
      emailVerified: true,
    });

    await db.update(schema.users)
      .set({ deletedAt: new Date().toISOString() })
      .where(eq(schema.users.id, 'user-123'));

    const session = await getSession(makeRequest(`Bearer ${token}`));
    expect(session).toBeNull();
  });
});

describe('requireSession', () => {
  it('throws UnauthorizedError when no valid session', async () => {
    const request = makeRequest();
    await expect(requireSession(request)).rejects.toThrow('Authentication required');
  });

  it('returns session user for valid token', async () => {
    const token = await signAccessToken({
      userId: 'admin-1',
      role: 'admin',
      emailVerified: true,
    });

    const request = makeRequest(`Bearer ${token}`);
    const session = await requireSession(request);

    expect(session.userId).toBe('admin-1');
    expect(session.role).toBe('admin');
    expect(session.emailVerified).toBe(true);
  });
});

describe('requireVerifiedSession', () => {
  it('throws UnauthorizedError when no session', async () => {
    const request = makeRequest();
    await expect(requireVerifiedSession(request)).rejects.toThrow('Authentication required');
  });

  it('passes through a verified session unchanged', async () => {
    const token = await signAccessToken({
      userId: 'verified-1',
      role: 'user',
      emailVerified: true,
    });

    const request = makeRequest(`Bearer ${token}`);
    const session = await requireVerifiedSession(request);

    expect(session).toEqual({
      userId: 'verified-1',
      role: 'user',
      emailVerified: true,
      authMethod: 'access_token',
    });
  });

  it('throws ForbiddenError with verification-related message when emailVerified=false', async () => {
    const token = await signAccessToken({
      userId: 'unverified-1',
      role: 'user',
      emailVerified: false,
    });

    const request = makeRequest(`Bearer ${token}`);
    await expect(requireVerifiedSession(request)).rejects.toThrow(/verif/i);
  });
});
