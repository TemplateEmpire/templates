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

describe('register', () => {
  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.emailVerifications);
    await db.delete(schema.users);
  });

  it('creates a new user and returns tokens', async () => {
    const result = await register({
      email: 'new@example.com',
      password: 'SecureP@ss123!',
      name: 'New User',
    });

    expect(result.user.email).toBe('new@example.com');
    expect(result.user.name).toBe('New User');
    expect(result.user.role).toBe('user');
    expect(result.user.emailVerified).toBe(false);
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
  });

  it('rejects duplicate email', async () => {
    await register({
      email: 'dup@example.com',
      password: 'SecureP@ss123!',
      name: 'First',
    });

    await expect(
      register({
        email: 'dup@example.com',
        password: 'SecureP@ss123!',
        name: 'Second',
      }),
    ).rejects.toThrow('Email already registered');
  });

  it('stores hashed password, not plaintext', async () => {
    await register({
      email: 'hash@example.com',
      password: 'SecureP@ss123!',
      name: 'Hash Test',
    });

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'hash@example.com'))
      .limit(1);
    expect(user?.passwordHash).not.toBe('SecureP@ss123!');
    expect(user?.passwordHash).toMatch(/^\$2[aby]?\$/);
  });
});
