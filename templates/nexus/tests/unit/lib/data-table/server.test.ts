// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest';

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
import { users } from '@/lib/db/schema';
import { executeDataTableQuery } from '@/lib/data-table/server';
import type { DataTableColumn } from '@/lib/data-table/types';

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  emailVerified: boolean;
  failedLoginCount: number;
  passwordHash: string | null;
  bio: string | null;
  avatarUrl: string | null;
  updatedAt: string;
  deletedAt: string | null;
  lockedUntil: string | null;
}

const userColumns: DataTableColumn<UserRow>[] = [
  { id: 'name', label: 'Name', type: 'string' },
  { id: 'email', label: 'Email', type: 'string' },
  { id: 'role', label: 'Role', type: 'enum', enumValues: ['admin', 'user'], searchable: false },
  { id: 'createdAt', label: 'Created', type: 'date', sortable: true },
];

async function seedUsers(rows: Array<{ id: string; email: string; name: string; role?: string }>): Promise<void> {
  const now = new Date().toISOString();
  for (const r of rows) {
    await db.insert(users).values({
      id: r.id,
      email: r.email,
      name: r.name,
      role: r.role ?? 'user',
      passwordHash: 'x',
      createdAt: now,
      updatedAt: now,
    });
  }
}

describe('executeDataTableQuery', () => {
  beforeEach(async () => {
    await db.delete(users);
  });

  it('paginates with 1-indexed page and accurate hasMore', async () => {
    await seedUsers(
      Array.from({ length: 12 }, (_, i) => ({
        id: `u${i + 1}`,
        email: `user${i + 1}@example.com`,
        name: `User ${String(i + 1).padStart(2, '0')}`,
      })),
    );

    const page1 = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 5, sort: [{ column: 'name', direction: 'asc' }] },
    });
    expect(page1.items).toHaveLength(5);
    expect(page1.meta.total).toBe(12);
    expect(page1.meta.hasMore).toBe(true);
    expect(page1.items[0]?.name).toBe('User 01');

    const page3 = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 3, pageSize: 5, sort: [{ column: 'name', direction: 'asc' }] },
    });
    expect(page3.items).toHaveLength(2);
    expect(page3.meta.hasMore).toBe(false);
    expect(page3.items[0]?.name).toBe('User 11');
  });

  it('applies sort direction (asc/desc) on a sortable column', async () => {
    await seedUsers([
      { id: 'a', email: 'a@x.com', name: 'Charlie' },
      { id: 'b', email: 'b@x.com', name: 'Alpha' },
      { id: 'c', email: 'c@x.com', name: 'Bravo' },
    ]);

    const asc = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 10, sort: [{ column: 'name', direction: 'asc' }] },
    });
    expect(asc.items.map((r) => r.name)).toEqual(['Alpha', 'Bravo', 'Charlie']);

    const desc = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 10, sort: [{ column: 'name', direction: 'desc' }] },
    });
    expect(desc.items.map((r) => r.name)).toEqual(['Charlie', 'Bravo', 'Alpha']);
  });

  it('ignores sort entries for columns not declared sortable', async () => {
    const cols: DataTableColumn<UserRow>[] = [
      { id: 'name', label: 'Name', type: 'string' },
      { id: 'email', label: 'Email', type: 'string', sortable: false },
    ];
    await seedUsers([
      { id: 'a', email: 'z@x.com', name: 'Charlie' },
      { id: 'b', email: 'a@x.com', name: 'Alpha' },
    ]);
    // Asking to sort by email (not sortable) is silently dropped - order falls
    // back to insertion order (no implicit sort applied).
    const result = await executeDataTableQuery<UserRow>({
      table: users,
      columns: cols,
      query: { page: 1, pageSize: 10, sort: [{ column: 'email', direction: 'asc' }] },
    });
    expect(result.items).toHaveLength(2);
  });

  it('global search uses ILIKE OR across searchable string columns', async () => {
    await seedUsers([
      { id: 'a', email: 'alice@example.com', name: 'Alice' },
      { id: 'b', email: 'bob@example.com', name: 'Bobby' },
      { id: 'c', email: 'carol@other.com', name: 'Carol' },
    ]);

    const byName = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 10, search: 'alice' },
    });
    expect(byName.items).toHaveLength(1);
    expect(byName.items[0]?.email).toBe('alice@example.com');

    const byEmailDomain = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 10, search: 'example.com' },
    });
    expect(byEmailDomain.items).toHaveLength(2);
  });

  it('applies typed per-column filters before pagination', async () => {
    await seedUsers([
      { id: 'a', email: 'alice@example.com', name: 'Alice Admin', role: 'admin' },
      { id: 'b', email: 'alice.viewer@example.com', name: 'Alice Viewer', role: 'user' },
      { id: 'c', email: 'carol@example.com', name: 'Carol Admin', role: 'admin' },
    ]);

    const filtered = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: {
        page: 1,
        pageSize: 10,
        filters: {
          name: 'alice',
          role: 'admin',
        },
      },
    });

    expect(filtered.items).toHaveLength(1);
    expect(filtered.items[0]?.email).toBe('alice@example.com');
  });

  it('escapes ILIKE wildcards so % does not match everything', async () => {
    await seedUsers([
      { id: 'a', email: 'a@x.com', name: 'fifty%percent' },
      { id: 'b', email: 'b@x.com', name: 'normal' },
    ]);

    const escaped = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 10, search: '50%' },
    });
    // Without escaping, '50%' would match every row via the trailing %.
    // With escaping, only the explicit '50%' substring matches, which is
    // not present, so we get 0 hits.
    expect(escaped.items).toHaveLength(0);

    const literalPercent = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 10, search: '%percent' },
    });
    expect(literalPercent.items).toHaveLength(1);
    expect(literalPercent.items[0]?.name).toBe('fifty%percent');
  });

  it('caps pageSize at maxPageSize and the hard 1000 limit', async () => {
    await seedUsers(
      Array.from({ length: 5 }, (_, i) => ({
        id: `cap${i}`,
        email: `cap${i}@x.com`,
        name: `Cap${i}`,
      })),
    );

    const requested = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 9999 },
      maxPageSize: 50,
    });
    expect(requested.meta.pageSize).toBe(50);

    const hardCap = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 5000 },
      maxPageSize: 5000,
    });
    expect(hardCap.meta.pageSize).toBe(1000);
  });

  it('applies optional row-level scope (where clause)', async () => {
    await seedUsers([
      { id: 'a', email: 'a@x.com', name: 'A', role: 'admin' },
      { id: 'b', email: 'b@x.com', name: 'B', role: 'user' },
      { id: 'c', email: 'c@x.com', name: 'C', role: 'user' },
    ]);

    const { eq } = await import('drizzle-orm');
    const result = await executeDataTableQuery<UserRow>({
      table: users,
      columns: userColumns,
      query: { page: 1, pageSize: 10 },
      where: eq(users.role, 'admin'),
    });
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.role).toBe('admin');
  });

  it('runs the optional row transform after fetch', async () => {
    await seedUsers([{ id: 'a', email: 'a@x.com', name: 'Alpha' }]);

    interface Redacted {
      id: string;
      email: string;
      name: string;
      passwordHash: 'REDACTED';
    }

    const result = await executeDataTableQuery<Redacted>({
      table: users,
      columns: [
        { id: 'name', label: 'Name', type: 'string' },
        { id: 'email', label: 'Email', type: 'string' },
      ],
      query: { page: 1, pageSize: 10 },
      transform: (row) => ({
        id: String(row.id),
        email: String(row.email),
        name: String(row.name),
        passwordHash: 'REDACTED' as const,
      }),
    });
    expect(result.items[0]?.passwordHash).toBe('REDACTED');
  });
});

