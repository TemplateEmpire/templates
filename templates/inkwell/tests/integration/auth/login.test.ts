// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';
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

    const result = await login({
      email: 'login@example.com',
      password: 'SecureP@ss123!',
    });

    expect(result.user.email).toBe('login@example.com');
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
  });

  it('rejects wrong password without leaking info', async () => {
    await register({
      email: 'wrong@example.com',
      password: 'SecureP@ss123!',
      name: 'Wrong Pass',
    });

    await expect(
      login({ email: 'wrong@example.com', password: 'WrongP@ss123!' }),
    ).rejects.toThrow('Invalid credentials');
  });

  it('rejects non-existent email without leaking info', async () => {
    await expect(
      login({ email: 'nobody@example.com', password: 'SecureP@ss123!' }),
    ).rejects.toThrow('Invalid credentials');
  });
});
