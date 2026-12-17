// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import * as schema from '@/lib/db/schema';
import { signAccessToken } from '@/lib/auth/jwt';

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
import { requireRole } from '@/lib/auth/rbac';

function makeRequest(token: string): NextRequest {
  return new NextRequest('http://localhost:3000/api/admin', {
    headers: { authorization: `Bearer ${token}` },
  });
}

describe('RBAC', () => {
  beforeEach(async () => {
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'admin-1',
        email: 'admin@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Admin',
        role: 'admin',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'mod-1',
        email: 'mod@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Moderator',
        role: 'moderator',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'user-1',
        email: 'user@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'User',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
  });

  it('allows matching role', async () => {
    const token = await signAccessToken({
      userId: 'admin-1',
      email: 'admin@example.com',
      role: 'admin',
    });

    const session = await requireRole(makeRequest(token), 'admin');
    expect(session.role).toBe('admin');
  });

  it('allows any of multiple roles', async () => {
    const token = await signAccessToken({
      userId: 'mod-1',
      email: 'mod@example.com',
      role: 'moderator',
    });

    const session = await requireRole(makeRequest(token), 'admin', 'moderator');
    expect(session.role).toBe('moderator');
  });

  it('rejects non-matching role', async () => {
    const token = await signAccessToken({
      userId: 'user-1',
      email: 'user@example.com',
      role: 'user',
    });

    await expect(requireRole(makeRequest(token), 'admin')).rejects.toThrow(
      'Insufficient permissions',
    );
  });

  it('rejects unauthenticated requests', async () => {
    const request = new NextRequest('http://localhost:3000/api/admin');
    await expect(requireRole(request, 'admin')).rejects.toThrow(
      'Authentication required',
    );
  });
});
