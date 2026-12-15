import { describe, it, expect, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq, like } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { seedDemoDatabase } from '@/lib/db/seed-demo';
import type { AppDatabase } from '@/lib/db';

/**
 * Phase 4 B8 - demo seed tests. Verifies the canonical seed runs first,
 * the demo extension adds the expected dataset, and re-running is a no-op
 * (idempotent guard via the sentinel email).
 */
describe('seedDemoDatabase', () => {
  let db: AppDatabase;

  beforeEach(async () => {
    const client = new PGlite();
    const pgDb = drizzle(client, { schema });
    await migrate(pgDb, { migrationsFolder: './src/lib/db/migrations' });
    db = pgDb as unknown as AppDatabase;
  });

  it('inserts the canonical admin row plus 18 demo end-users', async () => {
    await seedDemoDatabase(db);
    const allUsers = await db.select().from(schema.users);
    // 2 canonical (admin + demo) + 18 demo end-users
    expect(allUsers).toHaveLength(20);

    const demoUsers = await db
      .select()
      .from(schema.users)
      .where(like(schema.users.email, '%@example.demo'));
    expect(demoUsers).toHaveLength(18);
  });

  it('seeds demo audit-log entries with varied actions', async () => {
    await seedDemoDatabase(db);
    const auditRows = await db.select().from(schema.auditLog);
    // The canonical seed writes 60 audit entries; the demo extension adds 30.
    expect(auditRows.length).toBeGreaterThanOrEqual(30);

    const actions = new Set(auditRows.map((r) => r.action));
    // Demo actions cover the full action universe the dashboard charts expect.
    expect(actions.has('user.role_changed')).toBe(true);
    expect(actions.has('data.exported')).toBe(true);
    expect(actions.has('setting.updated')).toBe(true);
  });

  it('assigns each demo user to a real role row', async () => {
    await seedDemoDatabase(db);
    const demoUsers = await db
      .select()
      .from(schema.users)
      .where(like(schema.users.email, '%@example.demo'));
    const roleIds = await db.select({ id: schema.roles.id }).from(schema.roles);
    const validRoleIds = new Set(roleIds.map((r) => r.id));

    for (const u of demoUsers) {
      expect(u.roleId).not.toBeNull();
      expect(validRoleIds.has(u.roleId!)).toBe(true);
    }
  });

  it('is idempotent - running twice does not duplicate rows', async () => {
    await seedDemoDatabase(db);
    const after1 = await db.select().from(schema.users);

    await seedDemoDatabase(db);
    const after2 = await db.select().from(schema.users);

    expect(after2.length).toBe(after1.length);

    // Sentinel exists exactly once.
    const sentinel = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'alex.kim@example.demo'));
    expect(sentinel).toHaveLength(1);
  });
});

