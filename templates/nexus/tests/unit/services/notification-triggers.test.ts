// @vitest-environment node
/**
 * Phase 4 B6 - notification-trigger wiring tests.
 *
 * Verifies that the admin user-management writes that B6 hooked emit
 * exactly one in-app notification of the correct type to the target user
 * (NOT the actor). Audit-log behaviour is already covered by existing
 * admin-users service tests.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });
  return { db: testDb };
});

const ADMIN_PERMS = [
  'users:read', 'users:write', 'users:delete', 'users:invite',
  'roles:read', 'roles:assign',
  'data:read', 'data:write', 'data:export',
  'audit:read', 'audit:export',
  'security:read', 'security:force-logout',
];
const PERM_GROUP_BY_SLUG: Record<string, string> = {
  'users:read': 'Users', 'users:write': 'Users', 'users:delete': 'Users', 'users:invite': 'Users',
  'roles:read': 'Roles', 'roles:assign': 'Roles',
  'data:read': 'Data', 'data:write': 'Data', 'data:export': 'Data',
  'audit:read': 'Audit', 'audit:export': 'Audit',
  'security:read': 'Security', 'security:force-logout': 'Security',
};

async function seed() {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();
  await db.delete(schema.notifications);
  await db.delete(schema.auditLog);
  await db.delete(schema.passwordResets);
  await db.delete(schema.invitationTokens);
  await db.delete(schema.sessions);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  const [adminRole] = await db.insert(schema.roles).values({
    slug: 'admin', label: 'Admin', description: 'Full', isSystem: true, createdAt: now,
  }).returning();
  const [editorRole] = await db.insert(schema.roles).values({
    slug: 'editor', label: 'Editor', description: 'Edit', isSystem: true, createdAt: now,
  }).returning();
  const [viewerRole] = await db.insert(schema.roles).values({
    slug: 'viewer', label: 'Viewer', description: 'Read', isSystem: true, createdAt: now,
  }).returning();

  const permIds = new Map<string, string>();
  for (const slug of ADMIN_PERMS) {
    const [row] = await db.insert(schema.permissions).values({
      slug, label: slug, group: PERM_GROUP_BY_SLUG[slug]!, createdAt: now,
    }).returning();
    permIds.set(slug, row!.id);
  }
  for (const slug of ADMIN_PERMS) {
    await db.insert(schema.rolePermissions).values({
      roleId: adminRole!.id, permissionId: permIds.get(slug)!, createdAt: now,
    });
  }

  await db.insert(schema.users).values({
    id: 'actor-admin', email: 'admin@example.com', emailVerified: true,
    passwordHash: 'h', name: 'Admin', role: 'admin', roleId: adminRole!.id,
    status: 'active', createdAt: now, updatedAt: now,
  });

  return { adminRoleId: adminRole!.id, editorRoleId: editorRole!.id, viewerRoleId: viewerRole!.id };
}

describe('Phase 4 B6 notification triggers', () => {
  beforeEach(async () => {
    await seed();
  });

  it('inviteUser writes a "system" notification to the new user', async () => {
    const { db } = await import('@/lib/db');
    const { inviteUser } = await import('@/services/admin-users.service');

    const result = await inviteUser({
      email: 'newbie@example.com',
      name: 'Newbie',
      roleSlug: 'editor',
      invitedByUserId: 'actor-admin',
    });

    const rows = await db.select().from(schema.notifications);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.userId).toBe(result.userId);
    expect(rows[0]!.type).toBe('system');
    expect(rows[0]!.title).toMatch(/Welcome/);
  });

  it('updateUserAsAdmin status=suspended writes a "security" notification', async () => {
    const { db } = await import('@/lib/db');
    const { updateUserAsAdmin } = await import('@/services/admin-users.service');
    const ids = await seed();

    await db.insert(schema.users).values({
      id: 'target-1', email: 'target@example.com', emailVerified: true,
      passwordHash: 'h', name: 'Target', role: 'editor', roleId: ids.editorRoleId,
      status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    });

    await updateUserAsAdmin(
      'target-1',
      { status: 'suspended' },
      'actor-admin',
    );

    const rows = await db.select().from(schema.notifications);
    const targetNotifs = rows.filter((r) => r.userId === 'target-1');
    expect(targetNotifs).toHaveLength(1);
    expect(targetNotifs[0]!.type).toBe('security');
    expect(targetNotifs[0]!.title).toMatch(/suspended/i);
  });

  it('updateUserAsAdmin role change writes a "security" notification to the target', async () => {
    const { db } = await import('@/lib/db');
    const { updateUserAsAdmin } = await import('@/services/admin-users.service');
    const ids = await seed();

    await db.insert(schema.users).values({
      id: 'target-2', email: 'target2@example.com', emailVerified: true,
      passwordHash: 'h', name: 'Target Two', role: 'viewer', roleId: ids.viewerRoleId,
      status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    });

    await updateUserAsAdmin(
      'target-2',
      { roleSlug: 'editor' },
      'actor-admin',
    );

    const rows = await db.select().from(schema.notifications);
    const targetNotifs = rows.filter((r) => r.userId === 'target-2');
    expect(targetNotifs).toHaveLength(1);
    expect(targetNotifs[0]!.type).toBe('security');
    expect(targetNotifs[0]!.title).toMatch(/Role updated/i);
  });
});

