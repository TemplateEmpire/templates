// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import * as schema from '@/lib/db/schema';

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
import { createSession } from '@/lib/auth/session';
import { POST as logout } from '@/app/api/auth/logout/route';

describe('auth logout route', () => {
  beforeEach(async () => {
    await db.delete(schema.auditLog);
    await db.delete(schema.sessions);
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-logout',
      email: 'logout@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Logout User',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
  });

  it('revokes the current session when an API client logs out with only a bearer token', async () => {
    const pair = await createSession({ id: 'user-logout', role: 'user' }, {});
    const request = new NextRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${pair.accessToken}`,
      },
    });

    const response = await logout(request);

    expect(response.status).toBe(200);
    expect(await db.select().from(schema.sessions)).toHaveLength(0);
  });

  it('revokes both cookie and bearer sessions when they differ', async () => {
    const bearerPair = await createSession({ id: 'user-logout', role: 'user' }, {});
    const cookiePair = await createSession({ id: 'user-logout', role: 'user' }, {});
    const request = new NextRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${bearerPair.accessToken}`,
        cookie: `refreshToken=${cookiePair.refreshToken}`,
      },
    });

    const response = await logout(request);

    expect(response.status).toBe(200);
    expect(await db.select().from(schema.sessions)).toHaveLength(0);
  });

  it('rejects cross-site browser logout attempts without revoking the session', async () => {
    const pair = await createSession({ id: 'user-logout', role: 'user' }, {});
    const request = new NextRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${pair.accessToken}`,
        'sec-fetch-site': 'cross-site',
      },
    });

    const response = await logout(request);

    expect(response.status).toBe(403);
    expect(await db.select().from(schema.sessions)).toHaveLength(1);
  });
});
