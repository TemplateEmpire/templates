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

import { register, login } from '@/services/auth.service';
import { db } from '@/lib/db';

describe('login', () => {
  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);
  });

  it('returns tokens for valid credentials', async () => {
    await register({
      email: 'login@example.com',
      password: 'SecureP@ss123!',
      name: 'Login Test',
    });
    await db
      .update(schema.users)
      .set({ emailVerified: true, updatedAt: new Date().toISOString() })
      .where(eq(schema.users.email, 'login@example.com'));

    const result = await login({
      email: 'login@example.com',
      password: 'SecureP@ss123!',
    });

    expect(result.user.email).toBe('login@example.com');
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
  });

  it('rejects unverified email/password users', async () => {
    await register({
      email: 'unverified@example.com',
      password: 'SecureP@ss123!',
      name: 'Unverified User',
    });

    await expect(
      login({ email: 'unverified@example.com', password: 'SecureP@ss123!' }),
    ).rejects.toThrow('Verify your email before signing in');
  });

  it('rejects wrong password without leaking info', async () => {
    await register({
      email: 'wrong@example.com',
      password: 'SecureP@ss123!',
      name: 'Wrong Pass',
    });
    await db
      .update(schema.users)
      .set({ emailVerified: true, updatedAt: new Date().toISOString() })
      .where(eq(schema.users.email, 'wrong@example.com'));

    await expect(login({ email: 'wrong@example.com', password: 'WrongP@ss123!' })).rejects.toThrow(
      'Invalid credentials',
    );
  });

  it('increments failed login attempts atomically under concurrent wrong passwords', async () => {
    await register({
      email: 'race@example.com',
      password: 'SecureP@ss123!',
      name: 'Race Test',
    });
    await db
      .update(schema.users)
      .set({ emailVerified: true, updatedAt: new Date().toISOString() })
      .where(eq(schema.users.email, 'race@example.com'));

    const attempts = Array.from({ length: 5 }, () =>
      login({ email: 'race@example.com', password: 'WrongP@ss123!' }).catch((error) => error),
    );
    await Promise.all(attempts);

    const [user] = await db
      .select({
        failedLoginCount: schema.users.failedLoginCount,
        lockedUntil: schema.users.lockedUntil,
      })
      .from(schema.users)
      .where(eq(schema.users.email, 'race@example.com'))
      .limit(1);

    expect(user?.failedLoginCount).toBe(5);
    expect(user?.lockedUntil).toBeTruthy();
  });

  it('rejects non-existent email without leaking info', async () => {
    await expect(
      login({ email: 'nobody@example.com', password: 'SecureP@ss123!' }),
    ).rejects.toThrow('Invalid credentials');
  });

  it('rejects soft-deleted users as invalid credentials', async () => {
    await register({
      email: 'deleted-login@example.com',
      password: 'SecureP@ss123!',
      name: 'Deleted Login',
    });
    await db
      .update(schema.users)
      .set({
        emailVerified: true,
        deletedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.users.email, 'deleted-login@example.com'));

    await expect(
      login({ email: 'deleted-login@example.com', password: 'SecureP@ss123!' }),
    ).rejects.toThrow('Invalid credentials');
  });
});
