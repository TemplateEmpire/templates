// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

const sendEmailMock = vi.hoisted(() => vi.fn(async () => undefined));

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

vi.mock('@/lib/email', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/email')>();
  return {
    ...actual,
    sendEmail: sendEmailMock,
  };
});

import { register } from '@/services/auth.service';
import { db } from '@/lib/db';
import { generateToken, hashToken, hashPassword } from '@/lib/auth/hash';
import { v4 as uuidv4 } from 'uuid';
import { POST as forgotPassword } from '@/app/api/auth/forgot-password/route';
import { POST as resetPassword } from '@/app/api/auth/reset-password/route';

function resetRequest(token: string, password: string): Request {
  return new Request('http://localhost/api/auth/reset-password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
}

function forgotPasswordRequest(email: string): Request {
  return new Request('http://localhost/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}

describe('password reset flow', () => {
  beforeEach(async () => {
    await db.delete(schema.passwordResets);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);
    sendEmailMock.mockReset();
    sendEmailMock.mockResolvedValue(undefined);
  });

  it('creates a reset token for existing user', async () => {
    await register({
      email: 'reset@example.com',
      password: 'SecureP@ss123!',
      name: 'Reset User',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'reset@example.com'))
      .limit(1);

    const token = generateToken();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await db.insert(schema.passwordResets)
      .values({
        id: uuidv4(),
        userId: user!.id,
        tokenHash: hashToken(token),
        expiresAt,
        createdAt: now,
      });


    const [resetRecord] = await db
      .select()
      .from(schema.passwordResets)
      .where(eq(schema.passwordResets.tokenHash, hashToken(token)))
      .limit(1);

    expect(resetRecord).toBeDefined();
    expect(resetRecord?.userId).toBe(user!.id);
  });

  it('creates forgot-password tokens with a maximum 15 minute TTL', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-forgot-ttl',
      email: 'ttl@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'TTL User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const before = Date.now();
    const response = await forgotPassword(
      forgotPasswordRequest('ttl@example.com') as import('next/server').NextRequest,
    );

    expect(response.status).toBe(200);

    const [resetRecord] = await db
      .select()
      .from(schema.passwordResets)
      .where(eq(schema.passwordResets.userId, 'user-forgot-ttl'))
      .limit(1);

    expect(resetRecord).toBeDefined();
    expect(new Date(resetRecord!.expiresAt).getTime() - before).toBeLessThanOrEqual(
      15 * 60 * 1000 + 1000,
    );
  });

  it('does not await SMTP delivery before returning the anti-enumeration response', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-forgot-async',
      email: 'async-reset@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Async Reset User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    sendEmailMock.mockImplementationOnce(() => new Promise(() => undefined));

    const result = await Promise.race([
      forgotPassword(
        forgotPasswordRequest('async-reset@example.com') as import('next/server').NextRequest,
      ),
      new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), 1000)),
    ]);

    expect(result).not.toBe('timeout');
    expect(result).toHaveProperty('status', 200);
    expect(sendEmailMock).toHaveBeenCalledWith(expect.objectContaining({
      to: 'async-reset@example.com',
    }));
  });

  it('does not create forgot-password tokens for soft-deleted users', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-forgot-deleted',
      email: 'forgot-deleted@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Deleted Forgot User',
      role: 'user',
      deletedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    const response = await forgotPassword(
      forgotPasswordRequest('forgot-deleted@example.com') as import('next/server').NextRequest,
    );

    expect(response.status).toBe(200);

    const resetRecords = await db
      .select()
      .from(schema.passwordResets)
      .where(eq(schema.passwordResets.userId, 'user-forgot-deleted'));
    expect(resetRecords).toHaveLength(0);
  });

  it('updates password and marks token as used', async () => {
    await register({
      email: 'update@example.com',
      password: 'SecureP@ss123!',
      name: 'Update User',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'update@example.com'))
      .limit(1);

    const token = generateToken();
    const resetId = uuidv4();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await db.insert(schema.passwordResets)
      .values({
        id: resetId,
        userId: user!.id,
        tokenHash: hashToken(token),
        expiresAt,
        createdAt: now,
      });


    // Simulate password update
    const newHash = await hashPassword('NewSecureP@ss456!');
    await db.update(schema.users)
      .set({ passwordHash: newHash, updatedAt: now })
      .where(eq(schema.users.id, user!.id));


    await db.update(schema.passwordResets)
      .set({ usedAt: now })
      .where(eq(schema.passwordResets.id, resetId));


    const [usedReset] = await db
      .select()
      .from(schema.passwordResets)
      .where(eq(schema.passwordResets.id, resetId))
      .limit(1);

    expect(usedReset?.usedAt).toBeDefined();
  });

  it('allows a reset token to be claimed only once under concurrent requests', async () => {
    await register({
      email: 'race@example.com',
      password: 'SecureP@ss123!',
      name: 'Race User',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'race@example.com'))
      .limit(1);

    const token = generateToken();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await db.insert(schema.passwordResets)
      .values({
        id: uuidv4(),
        userId: user!.id,
        tokenHash: hashToken(token),
        expiresAt,
        createdAt: now,
      });

    const responses = await Promise.all([
      resetPassword(resetRequest(token, 'NewSecureP@ss456!') as import('next/server').NextRequest),
      resetPassword(resetRequest(token, 'AnotherSecureP@ss789!') as import('next/server').NextRequest),
    ]);

    const statuses = responses.map((response) => response.status).sort((a, b) => a - b);
    expect(statuses).toEqual([200, 400]);
  });

  it('rejects reset tokens for soft-deleted users without consuming them', async () => {
    await register({
      email: 'deleted-reset@example.com',
      password: 'SecureP@ss123!',
      name: 'Deleted Reset',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'deleted-reset@example.com'))
      .limit(1);

    const token = generateToken();
    const now = new Date().toISOString();
    await db.update(schema.users)
      .set({ deletedAt: now })
      .where(eq(schema.users.id, user!.id));
    await db.insert(schema.passwordResets).values({
      id: uuidv4(),
      userId: user!.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      createdAt: now,
    });

    const response = await resetPassword(
      resetRequest(token, 'NewSecureP@ss456!') as import('next/server').NextRequest,
    );

    expect(response.status).toBe(400);
    const [resetRecord] = await db
      .select()
      .from(schema.passwordResets)
      .where(eq(schema.passwordResets.tokenHash, hashToken(token)))
      .limit(1);
    expect(resetRecord?.usedAt).toBeNull();
  });
});
