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

  it('creates a new user and requires email verification before issuing tokens', async () => {
    const result = await register({
      email: 'new@example.com',
      password: 'SecureP@ss123!',
      name: 'New User',
    });

    expect(result.user.email).toBe('new@example.com');
    expect(result.user.name).toBe('New User');
    expect(result.user.role).toBe('user');
    expect(result.user.emailVerified).toBe(false);
    expect(result.requiresEmailVerification).toBe(true);
    expect(result.accessToken).toBeUndefined();
    expect(result.refreshToken).toBeUndefined();
  });

  it('does not leak that an email is already registered (anti-enumeration)', async () => {
    await register({
      email: 'dup@example.com',
      password: 'SecureP@ss123!',
      name: 'First',
    });

    // A duplicate must return the SAME generic verification-gated shape a fresh
    // sign-up returns — no distinct error, no tokens — so an attacker cannot
    // probe which emails exist. `created` is the internal flag the route uses
    // to skip the audit row + session; it is never serialised to the client.
    const result = await register({
      email: 'dup@example.com',
      password: 'SecureP@ss123!',
      name: 'Second',
    });

    expect(result.requiresEmailVerification).toBe(true);
    expect(result.created).toBe(false);
    expect(result.accessToken).toBeUndefined();
    expect(result.refreshToken).toBeUndefined();

    // The duplicate must NOT have been persisted: still exactly one row, and the
    // original name is unchanged (the second registration did not overwrite it).
    const rows = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'dup@example.com'));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.name).toBe('First');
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
