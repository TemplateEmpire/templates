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
import { generateToken, hashToken, hashPassword } from '@/lib/auth/hash';
import { v4 as uuidv4 } from 'uuid';
import { POST as resetPassword } from '@/app/api/auth/reset-password/route';

function resetRequest(token: string, password: string): Request {
  return new Request('http://localhost/api/auth/reset-password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
}

describe('password reset flow', () => {
  beforeEach(async () => {
    await db.delete(schema.passwordResets);
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);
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
});
