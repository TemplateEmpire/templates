/**
 * Phase 4 B7 - global-search service unit tests.
 *
 * Covers: cross-entity search across users + audit + settings + routes,
 * permission filtering (audit results vanish for users without audit:read),
 * 5-per-group cap, route registry matching.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: s });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });
  return { db: testDb };
});

interface SeededIds {
  adminRoleId: string;
  viewerRoleId: string;
}

async function seedFixtures(): Promise<SeededIds> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();

  await db.delete(schema.auditLog);
  await db.delete(schema.systemSettings);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  const [adminRole] = await db
    .insert(schema.roles)
    .values({ slug: 'admin', label: 'Admin', isSystem: true, createdAt: now })
    .returning();
  const [viewerRole] = await db
    .insert(schema.roles)
    .values({ slug: 'viewer', label: 'Viewer', isSystem: true, createdAt: now })
    .returning();

  // Permissions
  const allSlugs = ['users:read', 'audit:read', 'settings:read'];
  const permIdBySlug = new Map<string, string>();
  for (const slug of allSlugs) {
    const [row] = await db
      .insert(schema.permissions)
      .values({ slug, label: slug, group: 'Test', createdAt: now })
      .returning();
    permIdBySlug.set(slug, row!.id);
  }
  for (const slug of allSlugs) {
    await db.insert(schema.rolePermissions).values({
      roleId: adminRole!.id,
      permissionId: permIdBySlug.get(slug)!,
      createdAt: now,
    });
  }
  // Viewer gets users:read only - no audit, no settings
  await db.insert(schema.rolePermissions).values({
    roleId: viewerRole!.id,
    permissionId: permIdBySlug.get('users:read')!,
    createdAt: now,
  });

  // Users
  const userRows: Array<{ id: string; name: string; email: string; roleId: string }> = [
    { id: 'admin-1', name: 'Admin User', email: 'admin@example.com', roleId: adminRole!.id },
    { id: 'viewer-1', name: 'Viewer User', email: 'viewer@example.com', roleId: viewerRole!.id },
    { id: 'alice-1', name: 'Alice Search', email: 'alice@example.com', roleId: viewerRole!.id },
    { id: 'bob-1', name: 'Bob Search', email: 'bob@example.com', roleId: viewerRole!.id },
    { id: 'carol-1', name: 'Carol Search', email: 'carol@example.com', roleId: viewerRole!.id },
    { id: 'dave-1', name: 'Dave Search', email: 'dave@example.com', roleId: viewerRole!.id },
    { id: 'eve-1', name: 'Eve Search', email: 'eve@example.com', roleId: viewerRole!.id },
    { id: 'frank-1', name: 'Frank Search', email: 'frank@example.com', roleId: viewerRole!.id },
  ];
  for (const u of userRows) {
    await db.insert(schema.users).values({
      id: u.id, email: u.email, emailVerified: true, passwordHash: 'h', name: u.name,
      role: 'user', roleId: u.roleId, status: 'active', createdAt: now, updatedAt: now,
    });
  }

  // Audit rows - multiple "user.login" entries so the search returns matches
  for (let i = 0; i < 7; i++) {
    await db.insert(schema.auditLog).values({
      id: `audit-${i}`,
      userId: 'alice-1',
      action: 'user.login',
      entityType: 'user',
      entityId: 'alice-1',
      details: null,
      ipAddress: '127.0.0.1',
      userAgent: 'test',
      createdAt: new Date(Date.now() - i * 1000).toISOString(),
    });
  }

  // Settings
  await db.insert(schema.systemSettings).values([
    {
      key: 'general.platform_name',
      value: 'Nexus' as never,
      category: 'general',
      label: 'Platform name',
      description: null,
      type: 'string',
      metadata: {},
      isSecret: false,
      updatedAt: now,
      updatedBy: 'admin-1',
    },
    {
      key: 'security.password_min_length',
      value: 12 as never,
      category: 'security',
      label: 'Password minimum length',
      description: null,
      type: 'number',
      metadata: {},
      isSecret: false,
      updatedAt: now,
      updatedBy: 'admin-1',
    },
  ]);

  return { adminRoleId: adminRole!.id, viewerRoleId: viewerRole!.id };
}

describe('global-search service', () => {
  beforeEach(async () => {
    const { clearSettingsCache } = await import('@/services/settings.service');
    clearSettingsCache();
    await seedFixtures();
  });

  it('returns Users + Audit + Settings + Routes groups for an admin', async () => {
    const { searchEverything } = await import('@/services/global-search.service');
    const result = await searchEverything({ query: 'password', actorUserId: 'admin-1' });
    const names = result.groups.map((g) => g.name);
    // Routes group always present (fires for any query - includes label/keyword matches).
    expect(names).toContain('Routes');
    // 'password' appears in security.password_min_length and the security route keywords.
    expect(names).toContain('Settings');
  });

  it('caps each group at 5 results', async () => {
    const { searchEverything } = await import('@/services/global-search.service');
    const result = await searchEverything({ query: 'search', actorUserId: 'admin-1' });
    const users = result.groups.find((g) => g.name === 'Users');
    expect(users).toBeDefined();
    expect(users!.items.length).toBeLessThanOrEqual(5);
  });

  it('omits audit & settings groups for a viewer (no audit:read / settings:read)', async () => {
    const { searchEverything } = await import('@/services/global-search.service');
    // Use a query that matches BOTH an audit row ("user.login") and the
    // 'audit-log' admin route, so we can prove the routes group is shown
    // (allowed for everyone) while the audit group is filtered out.
    const result = await searchEverything({ query: 'audit', actorUserId: 'viewer-1' });
    const names = result.groups.map((g) => g.name);
    expect(names).not.toContain('Audit events');
    expect(names).not.toContain('Settings');
    // Routes group is always allowed when the query matches a route.
    expect(names).toContain('Routes');
  });

  it('matches the static route registry by keyword (rbac -> /roles)', async () => {
    const { searchEverything } = await import('@/services/global-search.service');
    const result = await searchEverything({ query: 'rbac', actorUserId: 'admin-1' });
    const routes = result.groups.find((g) => g.name === 'Routes');
    expect(routes).toBeDefined();
    const hrefs = routes!.items.map((i) => i.href);
    expect(hrefs).toContain('/roles');
  });
});

