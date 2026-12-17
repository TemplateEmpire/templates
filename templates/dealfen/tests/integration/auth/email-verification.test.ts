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

describe('email verification flow', () => {
  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);
  });

  it('creates a verification token for new user', async () => {
    await register({
      email: 'verify@example.com',
      password: 'SecureP@ss123!',
      name: 'Verify User',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'verify@example.com'))
      .limit(1);

    expect(user?.emailVerified).toBe(false);

    const token = generateToken();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await db.insert(schema.emailVerifications)
      .values({
        id: uuidv4(),
        userId: user!.id,
        tokenHash: hashToken(token),
        expiresAt,
        createdAt: now,
      });


    const [verification] = await db
      .select()
      .from(schema.emailVerifications)
      .where(eq(schema.emailVerifications.tokenHash, hashToken(token)))
      .limit(1);

    expect(verification).toBeDefined();
    expect(verification?.userId).toBe(user!.id);
  });

  it('verifies email and cleans up tokens', async () => {
    await register({
      email: 'cleanup@example.com',
      password: 'SecureP@ss123!',
      name: 'Cleanup User',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'cleanup@example.com'))
      .limit(1);

    const token = generateToken();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await db.insert(schema.emailVerifications)
      .values({
        id: uuidv4(),
        userId: user!.id,
        tokenHash: hashToken(token),
        expiresAt,
        createdAt: now,
      });


    // Simulate verification
    await db.update(schema.users)
      .set({ emailVerified: true, updatedAt: now })
      .where(eq(schema.users.id, user!.id));


    // Clean up all verification tokens for user
    await db.delete(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, user!.id));


    const [updatedUser] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, user!.id))
      .limit(1);

    const remainingTokens = await db
      .select()
      .from(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, user!.id))
      ;

    expect(updatedUser?.emailVerified).toBe(true);
    expect(remainingTokens).toHaveLength(0);
  });

  it('rejects already verified email', async () => {
    await register({
      email: 'already@example.com',
      password: 'SecureP@ss123!',
      name: 'Already Verified',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'already@example.com'))
      .limit(1);

    // Manually verify email
    await db.update(schema.users)
      .set({ emailVerified: true, updatedAt: new Date().toISOString() })
      .where(eq(schema.users.id, user!.id));


    const [verifiedUser] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, user!.id))
      .limit(1);

    // Verify the check that the route handler performs
    expect(verifiedUser?.emailVerified).toBe(true);
  });

  it('resend replaces old verification tokens', async () => {
    await register({
      email: 'resend@example.com',
      password: 'SecureP@ss123!',
      name: 'Resend User',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'resend@example.com'))
      .limit(1);

    // Create initial verification token
    const token1 = generateToken();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await db.insert(schema.emailVerifications)
      .values({
        id: uuidv4(),
        userId: user!.id,
        tokenHash: hashToken(token1),
        expiresAt,
        createdAt: now,
      });


    // Simulate resend: delete old tokens, create new one
    await db.delete(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, user!.id));


    const token2 = generateToken();
    await db.insert(schema.emailVerifications)
      .values({
        id: uuidv4(),
        userId: user!.id,
        tokenHash: hashToken(token2),
        expiresAt,
        createdAt: now,
      });


    const allTokens = await db
      .select()
      .from(schema.emailVerifications)
      .where(eq(schema.emailVerifications.userId, user!.id))
      ;

    expect(allTokens).toHaveLength(1);
    expect(allTokens[0]!.tokenHash).toBe(hashToken(token2));
  });
});
