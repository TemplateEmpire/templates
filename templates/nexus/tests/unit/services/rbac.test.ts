import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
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
  'data:read', 'data:write', 'data:delete', 'data:export', 'data:import',
  'settings:read', 'settings:write',
  'audit:read', 'audit:export',
  'security:read', 'security:force-logout',
];
const EDITOR_PERMS = ['users:read', 'roles:read', 'data:read', 'data:write', 'data:export', 'audit:read'];
const VIEWER_PERMS = ['users:read', 'roles:read', 'data:read', 'audit:read'];

interface SeededIds {
  adminRoleId: string;
  editorRoleId: string;
  viewerRoleId: string;
}

async function seedRbacFixture(): Promise<SeededIds> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();

  // Clean slate (these tables share FKs, order matters).
  await db.delete(schema.auditLog);
  await db.delete(schema.rolePermissions);
  await db.delete(schema.users);
  await db.delete(schema.permissions);
  await db.delete(schema.roles);

  // Roles
  const [adminRole] = await db.insert(schema.roles).values({
    slug: 'admin', label: 'Admin', description: 'Full', isSystem: true, createdAt: now,
  }).returning();
  const [editorRole] = await db.insert(schema.roles).values({
    slug: 'editor', label: 'Editor', description: 'Edit', isSystem: true, createdAt: now,
  }).returning();
  const [viewerRole] = await db.insert(schema.roles).values({
    slug: 'viewer', label: 'Viewer', description: 'Read', isSystem: true, createdAt: now,
  }).returning();

  // Permissions
  const permGroupBySlug: Record<string, string> = {
    'users:read': 'Users', 'users:write': 'Users', 'users:delete': 'Users', 'users:invite': 'Users',
    'roles:read': 'Roles', 'roles:assign': 'Roles',
    'data:read': 'Data', 'data:write': 'Data', 'data:delete': 'Data', 'data:export': 'Data', 'data:import': 'Data',
    'settings:read': 'Settings', 'settings:write': 'Settings',
    'audit:read': 'Audit', 'audit:export': 'Audit',
    'security:read': 'Security', 'security:force-logout': 'Security',
  };
  const permIdBySlug = new Map<string, string>();
  for (const slug of ADMIN_PERMS) {
    const [row] = await db.insert(schema.permissions).values({
      slug,
      label: slug,
      group: permGroupBySlug[slug]!,
      createdAt: now,
    }).returning();
    permIdBySlug.set(slug, row!.id);
  }

  async function attach(roleId: string, slugs: string[]): Promise<void> {
    for (const slug of slugs) {
      await db.insert(schema.rolePermissions).values({
        roleId,
        permissionId: permIdBySlug.get(slug)!,
        createdAt: now,
      });
    }
  }
  await attach(adminRole!.id, ADMIN_PERMS);
  await attach(editorRole!.id, EDITOR_PERMS);
  await attach(viewerRole!.id, VIEWER_PERMS);

  return {
    adminRoleId: adminRole!.id,
    editorRoleId: editorRole!.id,
    viewerRoleId: viewerRole!.id,
  };
}

async function insertUser(
  id: string,
  email: string,
  legacyRole: string,
  roleId: string | null,
): Promise<void> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id,
    email,
    emailVerified: true,
    passwordHash: 'hash',
    name: id,
    role: legacyRole,
    roleId,
    createdAt: now,
    updatedAt: now,
  });
}

describe('rbac service', () => {
  beforeEach(async () => {
    await seedRbacFixture();
  });

  it('listRoles returns Admin/Editor/Viewer with their permissions populated', async () => {
    const { listRoles } = await import('@/services/rbac.service');
    const roles = await listRoles();
    const bySlug = Object.fromEntries(roles.map((r) => [r.slug, r]));

    expect(bySlug.admin?.permissions.map((p) => p.slug).sort()).toEqual([...ADMIN_PERMS].sort());
    expect(bySlug.editor?.permissions.map((p) => p.slug).sort()).toEqual([...EDITOR_PERMS].sort());
    expect(bySlug.viewer?.permissions.map((p) => p.slug).sort()).toEqual([...VIEWER_PERMS].sort());
    expect(bySlug.admin?.isSystem).toBe(true);
  });

  it('getUserPermissions returns full set for an admin user via roleId', async () => {
    const { adminRoleId } = await seedRbacFixture();
    await insertUser('admin-1', 'admin1@example.com', 'admin', adminRoleId);

    const { getUserPermissions } = await import('@/services/rbac.service');
    const perms = await getUserPermissions('admin-1');
    expect(perms.sort()).toEqual([...ADMIN_PERMS].sort());
  });

  it('getUserPermissions returns editor subset for an editor user', async () => {
    const { editorRoleId } = await seedRbacFixture();
    await insertUser('ed-1', 'ed@example.com', 'editor', editorRoleId);

    const { getUserPermissions } = await import('@/services/rbac.service');
    const perms = await getUserPermissions('ed-1');
    expect(perms.sort()).toEqual([...EDITOR_PERMS].sort());
  });

  it('getUserPermissions returns read-level set for a viewer user', async () => {
    const { viewerRoleId } = await seedRbacFixture();
    await insertUser('vw-1', 'vw@example.com', 'viewer', viewerRoleId);

    const { getUserPermissions } = await import('@/services/rbac.service');
    const perms = await getUserPermissions('vw-1');
    expect(perms.sort()).toEqual([...VIEWER_PERMS].sort());
  });

  it('userHasPermission returns true / false correctly', async () => {
    const { editorRoleId } = await seedRbacFixture();
    await insertUser('ed-2', 'ed2@example.com', 'editor', editorRoleId);

    const { userHasPermission } = await import('@/services/rbac.service');
    expect(await userHasPermission('ed-2', 'data:write')).toBe(true);
    expect(await userHasPermission('ed-2', 'users:delete')).toBe(false);
    expect(await userHasPermission('ed-2', 'security:force-logout')).toBe(false);
  });

  it('falls back to legacy users.role varchar when roleId is null', async () => {
    await seedRbacFixture();
    // Admin via legacy varchar only - no roleId.
    await insertUser('legacy-admin', 'la@example.com', 'admin', null);
    // Default 'user' varchar also resolves (mapped to viewer).
    await insertUser('legacy-user', 'lu@example.com', 'user', null);

    const { getUserPermissions, userHasPermission } = await import('@/services/rbac.service');

    const adminPerms = await getUserPermissions('legacy-admin');
    expect(adminPerms.sort()).toEqual([...ADMIN_PERMS].sort());

    const userPerms = await getUserPermissions('legacy-user');
    expect(userPerms.sort()).toEqual([...VIEWER_PERMS].sort());

    expect(await userHasPermission('legacy-user', 'data:read')).toBe(true);
    expect(await userHasPermission('legacy-user', 'data:write')).toBe(false);
  });

  it('assignRoleToUser updates both columns and writes audit log', async () => {
    const { adminRoleId, editorRoleId } = await seedRbacFixture();
    await insertUser('actor-1', 'actor@example.com', 'admin', adminRoleId);
    await insertUser('target-1', 'target@example.com', 'user', null);

    const { assignRoleToUser } = await import('@/services/rbac.service');
    await assignRoleToUser('target-1', 'editor', 'actor-1');

    const { db } = await import('@/lib/db');
    const [updated] = await db.select().from(schema.users).where(eq(schema.users.id, 'target-1'));
    expect(updated?.roleId).toBe(editorRoleId);
    expect(updated?.role).toBe('editor');

    const auditRows = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.role_changed'));
    expect(auditRows).toHaveLength(1);
    expect(auditRows[0]?.userId).toBe('actor-1');
    expect(auditRows[0]?.entityId).toBe('target-1');
    const details = JSON.parse(auditRows[0]?.details ?? '{}') as {
      from: string; to: string; actor: string;
    };
    expect(details.from).toBe('user');
    expect(details.to).toBe('editor');
    expect(details.actor).toBe('actor-1');
  });

  it('listPermissionsByGroup buckets permissions by their group', async () => {
    await seedRbacFixture();
    const { listPermissionsByGroup } = await import('@/services/rbac.service');
    const grouped = await listPermissionsByGroup();

    expect(Object.keys(grouped).sort()).toEqual(['Audit', 'Data', 'Roles', 'Security', 'Settings', 'Users']);
    expect(grouped.Users?.map((p) => p.slug).sort()).toEqual(
      ['users:delete', 'users:invite', 'users:read', 'users:write'],
    );
  });
});

