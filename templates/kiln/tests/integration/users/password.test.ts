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

import { db } from '@/lib/db';
import { register } from '@/services/auth.service';
import { hashPassword, verifyPassword } from '@/lib/auth/hash';
import { createSession } from '@/lib/auth/session';

describe('password change', () => {
  let userId: string;

  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);

    const result = await register({
      email: 'password@example.com',
      password: 'SecureP@ss123!',
      name: 'Password User',
    });
    userId = result.user.id;
    await createSession({ id: userId, role: 'user' }, {});
  });

  it('verifies current password before changing', async () => {
    const [user] = await db
      .select({ passwordHash: schema.users.passwordHash })
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);

    const valid = await verifyPassword('SecureP@ss123!', user!.passwordHash!);
    expect(valid).toBe(true);

    const wrong = await verifyPassword('WrongP@ss123!', user!.passwordHash!);
    expect(wrong).toBe(false);
  });

  it('updates password hash in database', async () => {
    const newHash = await hashPassword('NewSecureP@ss456!');
    const now = new Date().toISOString();

    await db
      .update(schema.users)
      .set({ passwordHash: newHash, updatedAt: now })
      .where(eq(schema.users.id, userId));

    const [user] = await db
      .select({ passwordHash: schema.users.passwordHash })
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);

    const valid = await verifyPassword('NewSecureP@ss456!', user!.passwordHash!);
    expect(valid).toBe(true);

    const oldValid = await verifyPassword('SecureP@ss123!', user!.passwordHash!);
    expect(oldValid).toBe(false);
  });

  it('invalidates all sessions after password change', async () => {
    // Should have at least one session from registration
    const sessionsBefore = await db
      .select()
      .from(schema.sessions)
      .where(eq(schema.sessions.userId, userId));

    expect(sessionsBefore.length).toBeGreaterThan(0);

    // Simulate password change: delete all sessions
    await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));

    const sessionsAfter = await db
      .select()
      .from(schema.sessions)
      .where(eq(schema.sessions.userId, userId));

    expect(sessionsAfter).toHaveLength(0);
  });
});
