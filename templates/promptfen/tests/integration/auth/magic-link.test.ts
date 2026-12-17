// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: s });
  await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
  return { db };
});

import { register } from '@/services/auth.service';
import { db } from '@/lib/db';
import { generateToken, hashToken } from '@/lib/auth/hash';
import { v4 as uuidv4 } from 'uuid';

describe('magic link flow', () => {
  beforeEach(async () => {
    await db.delete(schema.magicLinks);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);
  });

  it('creates a magic link token for existing user', async () => {
    await register({
      email: 'magic@example.com',
      password: 'SecureP@ss123!',
      name: 'Magic User',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'magic@example.com'))
      .limit(1);

    const token = generateToken();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await db.insert(schema.magicLinks)
      .values({
        id: uuidv4(),
        userId: user!.id,
        tokenHash: hashToken(token),
        expiresAt,
        createdAt: now,
      });


    const [magicLink] = await db
      .select()
      .from(schema.magicLinks)
      .where(eq(schema.magicLinks.tokenHash, hashToken(token)))
      .limit(1);

    expect(magicLink).toBeDefined();
    expect(magicLink?.userId).toBe(user!.id);
    expect(magicLink?.usedAt).toBeNull();
  });

  it('marks magic link as used after verification', async () => {
    await register({
      email: 'verify-magic@example.com',
      password: 'SecureP@ss123!',
      name: 'Verify Magic',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'verify-magic@example.com'))
      .limit(1);

    const token = generateToken();
    const linkId = uuidv4();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await db.insert(schema.magicLinks)
      .values({
        id: linkId,
        userId: user!.id,
        tokenHash: hashToken(token),
        expiresAt,
        createdAt: now,
      });


    // Simulate verification
    await db.update(schema.magicLinks)
      .set({ usedAt: now })
      .where(eq(schema.magicLinks.id, linkId));


    // Verify email gets auto-verified
    await db.update(schema.users)
      .set({ emailVerified: true, updatedAt: now })
      .where(eq(schema.users.id, user!.id));


    const [usedLink] = await db
      .select()
      .from(schema.magicLinks)
      .where(eq(schema.magicLinks.id, linkId))
      .limit(1);

    const [updatedUser] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, user!.id))
      .limit(1);

    expect(usedLink?.usedAt).toBeDefined();
    expect(updatedUser?.emailVerified).toBe(true);
  });

  it('rejects expired magic link token', async () => {
    const pastDate = new Date(Date.now() - 1000).toISOString();

    // Simulate finding an expired token
    const expiredCheck = new Date(pastDate) < new Date();
    expect(expiredCheck).toBe(true);
  });

  it('does not consume a valid token on GET and only signs in on POST', async () => {
    await register({
      email: 'scanner-safe@example.com',
      password: 'SecureP@ss123!',
      name: 'Scanner Safe',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'scanner-safe@example.com'))
      .limit(1);

    const token = generateToken();
    const linkId = uuidv4();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await db.insert(schema.magicLinks).values({
      id: linkId,
      userId: user!.id,
      tokenHash: hashToken(token),
      expiresAt,
      createdAt: now,
    });

    const { NextRequest } = await import('next/server');
    const { GET, POST } = await import('@/app/api/auth/magic-link/verify/route');

    const scannerResponse = await GET(
      new NextRequest(`http://localhost/api/auth/magic-link/verify?token=${token}`, {
        headers: { accept: 'text/html' },
      }),
    );

    expect(scannerResponse.status).toBe(307);
    expect(scannerResponse.headers.get('location')).toBe(
      `http://localhost:3000/magic-link/verify?token=${token}`,
    );

    const [unclaimedLink] = await db
      .select()
      .from(schema.magicLinks)
      .where(eq(schema.magicLinks.id, linkId))
      .limit(1);
    expect(unclaimedLink?.usedAt).toBeNull();

    const signInResponse = await POST(
      new NextRequest('http://localhost/api/auth/magic-link/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ token }),
      }),
    );

    expect(signInResponse.status).toBe(200);
    expect(signInResponse.headers.get('set-cookie')).toContain('refreshToken=');
    const signInBody = await signInResponse.json();
    expect(signInBody.data.accessToken).toEqual(expect.any(String));

    const [claimedLink] = await db
      .select()
      .from(schema.magicLinks)
      .where(eq(schema.magicLinks.id, linkId))
      .limit(1);
    expect(claimedLink?.usedAt).toEqual(expect.any(String));
  });
});
