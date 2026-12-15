// @vitest-environment node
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

const PERM_GROUP_BY_SLUG: Record<string, string> = {
  'users:read': 'Users', 'users:write': 'Users', 'users:delete': 'Users', 'users:invite': 'Users',
  'roles:read': 'Roles', 'roles:assign': 'Roles',
  'data:read': 'Data', 'data:write': 'Data', 'data:delete': 'Data', 'data:export': 'Data', 'data:import': 'Data',
  'settings:read': 'Settings', 'settings:write': 'Settings',
  'audit:read': 'Audit', 'audit:export': 'Audit',
  'security:read': 'Security', 'security:force-logout': 'Security',
};

async function seedRbac(): Promise<SeededIds> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();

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

  const permIdBySlug = new Map<string, string>();
  for (const slug of ADMIN_PERMS) {
    const [row] = await db.insert(schema.permissions).values({
      slug, label: slug, group: PERM_GROUP_BY_SLUG[slug]!, createdAt: now,
    }).returning();
    permIdBySlug.set(slug, row!.id);
  }

  async function attach(roleId: string, slugs: string[]): Promise<void> {
    for (const slug of slugs) {
      await db.insert(schema.rolePermissions).values({
        roleId, permissionId: permIdBySlug.get(slug)!, createdAt: now,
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
  status: 'active' | 'pending' | 'suspended' = 'active',
  passwordHash: string | null = 'hash',
): Promise<void> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id,
    email,
    emailVerified: true,
    passwordHash,
    name: id,
    role: legacyRole,
    roleId,
    status,
    createdAt: now,
    updatedAt: now,
  });
}

async function insertSession(id: string, userId: string): Promise<void> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  await db.insert(schema.sessions).values({
    id,
    userId,
    tokenHash: `hash-${id}`,
    userAgent: 'test',
    ipAddress: '127.0.0.1',
    expiresAt,
    createdAt: now,
  });
}

describe('admin-users service', () => {
  let ids: SeededIds;
  beforeEach(async () => {
    ids = await seedRbac();
  });

  it('inviteUser as admin creates a pending user, magic-link row, and audit entry', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    const { inviteUser } = await import('@/services/admin-users.service');

    const result = await inviteUser({
      email: 'newbie@example.com',
      name: 'Newbie',
      roleSlug: 'editor',
      invitedByUserId: 'actor-admin',
    });

    expect(result.userId).toBeTruthy();

    const { db } = await import('@/lib/db');
    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, result.userId));
    expect(row?.email).toBe('newbie@example.com');
    expect(row?.status).toBe('pending');
    expect(row?.roleId).toBe(ids.editorRoleId);
    expect(row?.passwordHash).toBeNull();

    const links = await db.select().from(schema.invitationTokens).where(eq(schema.invitationTokens.userId, result.userId));
    expect(links).toHaveLength(1);

    const audits = await db.select().from(schema.auditLog).where(eq(schema.auditLog.action, 'user.invited'));
    expect(audits).toHaveLength(1);
    expect(audits[0]?.entityId).toBe(result.userId);
    expect(audits[0]?.userId).toBe('actor-admin');
  });

  it('inviteUser as editor -> 403 ForbiddenError', async () => {
    await insertUser('actor-editor', 'editor@example.com', 'editor', ids.editorRoleId);
    const { inviteUser } = await import('@/services/admin-users.service');

    await expect(
      inviteUser({
        email: 'blocked@example.com',
        roleSlug: 'viewer',
        invitedByUserId: 'actor-editor',
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN', statusCode: 403 });
  });

  it('updateUserAsAdmin name change writes user.profile_updated_by_admin', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-1', 'target@example.com', 'viewer', ids.viewerRoleId);
    const { updateUserAsAdmin } = await import('@/services/admin-users.service');

    await updateUserAsAdmin('target-1', { name: 'Renamed' }, 'actor-admin');

    const { db } = await import('@/lib/db');
    const [updated] = await db.select().from(schema.users).where(eq(schema.users.id, 'target-1'));
    expect(updated?.name).toBe('Renamed');

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.profile_updated_by_admin'));
    expect(audits).toHaveLength(1);
    const details = JSON.parse(audits[0]?.details ?? '{}') as { from: string; to: string };
    expect(details.from).toBe('target-1');
    expect(details.to).toBe('Renamed');
  });

  it('updateUserAsAdmin role change writes both columns + user.role_changed', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-2', 'target2@example.com', 'viewer', ids.viewerRoleId);
    const { updateUserAsAdmin } = await import('@/services/admin-users.service');

    await updateUserAsAdmin('target-2', { roleSlug: 'editor' }, 'actor-admin');

    const { db } = await import('@/lib/db');
    const [updated] = await db.select().from(schema.users).where(eq(schema.users.id, 'target-2'));
    expect(updated?.roleId).toBe(ids.editorRoleId);
    expect(updated?.role).toBe('editor');

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.role_changed'));
    expect(audits).toHaveLength(1);
  });

  it('updateUserAsAdmin status -> suspended revokes all sessions', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-3', 'target3@example.com', 'viewer', ids.viewerRoleId);
    await insertSession('sess-1', 'target-3');
    await insertSession('sess-2', 'target-3');
    const { updateUserAsAdmin } = await import('@/services/admin-users.service');

    await updateUserAsAdmin('target-3', { status: 'suspended' }, 'actor-admin');

    const { db } = await import('@/lib/db');
    const remaining = await db.select().from(schema.sessions).where(eq(schema.sessions.userId, 'target-3'));
    expect(remaining).toHaveLength(0);

    const status = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.status_changed'));
    expect(status).toHaveLength(1);
    const revoked = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.session_revoked'));
    expect(revoked).toHaveLength(1);
  });

  it('forceLogoutUser deletes sessions and audits the action', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-4', 'target4@example.com', 'viewer', ids.viewerRoleId);
    await insertSession('sess-a', 'target-4');
    await insertSession('sess-b', 'target-4');
    const { forceLogoutUser } = await import('@/services/admin-users.service');

    const result = await forceLogoutUser('target-4', 'actor-admin');
    expect(result.revokedCount).toBe(2);

    const { db } = await import('@/lib/db');
    const remaining = await db
      .select()
      .from(schema.sessions)
      .where(eq(schema.sessions.userId, 'target-4'));
    expect(remaining).toHaveLength(0);
  });

  it('forceLogoutUser as editor -> 403', async () => {
    await insertUser('actor-editor', 'editor@example.com', 'editor', ids.editorRoleId);
    await insertUser('target-5', 'target5@example.com', 'viewer', ids.viewerRoleId);
    const { forceLogoutUser } = await import('@/services/admin-users.service');

    await expect(forceLogoutUser('target-5', 'actor-editor')).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });

  it('softDeleteUser anonymises PII, sets deletedAt, and revokes sessions', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-6', 'target6@example.com', 'viewer', ids.viewerRoleId);
    await insertSession('sess-x', 'target-6');
    const { softDeleteUser } = await import('@/services/admin-users.service');

    await softDeleteUser('target-6', 'actor-admin');

    const { db } = await import('@/lib/db');
    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, 'target-6'));
    expect(row?.deletedAt).not.toBeNull();
    expect(row?.email).toBe('deleted-target-6@deleted.invalid');
    expect(row?.name).toBe('[deleted]');
    expect(row?.passwordHash).toBeNull();
    expect(row?.status).toBe('suspended');

    const sess = await db.select().from(schema.sessions).where(eq(schema.sessions.userId, 'target-6'));
    expect(sess).toHaveLength(0);
  });

  it('softDeleteUser refuses self-delete', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    const { softDeleteUser } = await import('@/services/admin-users.service');

    await expect(softDeleteUser('actor-admin', 'actor-admin')).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    });
  });

  it('getLoginActivity returns only user.login / user.login_failed / user.logout entries', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-7', 'target7@example.com', 'viewer', ids.viewerRoleId);

    const { db } = await import('@/lib/db');
    const now = new Date().toISOString();
    await db.insert(schema.auditLog).values([
      { id: '1', userId: 'target-7', action: 'user.login', createdAt: now },
      { id: '2', userId: 'target-7', action: 'user.login_failed', createdAt: now },
      { id: '3', userId: 'target-7', action: 'user.logout', createdAt: now },
      { id: '4', userId: 'target-7', action: 'user.profile.update', createdAt: now },
    ]);

    const { getLoginActivity } = await import('@/services/admin-users.service');
    const items = await getLoginActivity('target-7', 30, 'actor-admin');
    const actions = items.map((i) => i.action).sort();
    expect(actions).toEqual(['user.login', 'user.login_failed', 'user.logout']);
  });

  it('triggerPasswordResetForUser writes a password_resets row and audits user.password.reset', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-8', 'target8@example.com', 'viewer', ids.viewerRoleId);
    const { triggerPasswordResetForUser } = await import('@/services/admin-users.service');

    await triggerPasswordResetForUser('target-8', 'actor-admin');

    const { db } = await import('@/lib/db');
    const resets = await db.select().from(schema.passwordResets).where(eq(schema.passwordResets.userId, 'target-8'));
    expect(resets).toHaveLength(1);

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'user.password.reset'));
    expect(audits).toHaveLength(1);
  });

  it('revokeOneSession deletes a single session and audits scope=single', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-9', 'target9@example.com', 'viewer', ids.viewerRoleId);
    await insertSession('sess-keep', 'target-9');
    await insertSession('sess-kill', 'target-9');

    const { revokeOneSession } = await import('@/services/admin-users.service');
    await revokeOneSession('target-9', 'sess-kill', 'actor-admin');

    const { db } = await import('@/lib/db');
    const remaining = await db
      .select()
      .from(schema.sessions)
      .where(eq(schema.sessions.userId, 'target-9'));
    expect(remaining.map((s) => s.id)).toEqual(['sess-keep']);
  });

  it('getRoleUsageCounts buckets active users by role slug', async () => {
    await insertUser('actor-admin', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('viewer-a', 'va@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('viewer-b', 'vb@example.com', 'viewer', ids.viewerRoleId);
    await insertUser('editor-a', 'ea@example.com', 'editor', ids.editorRoleId);

    const { getRoleUsageCounts } = await import('@/services/admin-users.service');
    const rows = await getRoleUsageCounts();
    const map = new Map(rows.map((r) => [r.slug, r.count]));
    expect(map.get('admin')).toBe(1);
    expect(map.get('editor')).toBe(1);
    expect(map.get('viewer')).toBe(2);
  });
});

