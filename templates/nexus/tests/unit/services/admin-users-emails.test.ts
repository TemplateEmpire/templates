// @vitest-environment node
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

// Spy on sendEmail without replacing the template builders. Each test asserts
// the subject/body produced by the relevant template helper makes it through.
const sendEmailSpy = vi.fn().mockResolvedValue(undefined);
vi.mock('@/lib/email', async () => {
  const actual = await vi.importActual<typeof import('@/lib/email')>('@/lib/email');
  return { ...actual, sendEmail: sendEmailSpy };
});

const ADMIN_PERMS = [
  'users:read', 'users:write', 'users:delete', 'users:invite',
  'roles:read', 'roles:assign',
  'data:read', 'data:write', 'data:delete', 'data:export', 'data:import',
  'settings:read', 'settings:write',
  'audit:read', 'audit:export',
  'security:read', 'security:force-logout',
];

const PERM_GROUP_BY_SLUG: Record<string, string> = {
  'users:read': 'Users', 'users:write': 'Users', 'users:delete': 'Users', 'users:invite': 'Users',
  'roles:read': 'Roles', 'roles:assign': 'Roles',
  'data:read': 'Data', 'data:write': 'Data', 'data:delete': 'Data', 'data:export': 'Data', 'data:import': 'Data',
  'settings:read': 'Settings', 'settings:write': 'Settings',
  'audit:read': 'Audit', 'audit:export': 'Audit',
  'security:read': 'Security', 'security:force-logout': 'Security',
};

interface SeededIds { adminRoleId: string; editorRoleId: string; viewerRoleId: string }

async function seedRbac(): Promise<SeededIds> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();

  await db.delete(schema.auditLog);
  await db.delete(schema.notifications);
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

  for (const slug of ADMIN_PERMS) {
    await db.insert(schema.rolePermissions).values({
      roleId: adminRole!.id, permissionId: permIdBySlug.get(slug)!, createdAt: now,
    });
  }

  return { adminRoleId: adminRole!.id, editorRoleId: editorRole!.id, viewerRoleId: viewerRole!.id };
}

async function insertUser(id: string, email: string, legacyRole: string, roleId: string | null, status: 'active' | 'pending' | 'suspended' = 'active'): Promise<void> {
  const { db } = await import('@/lib/db');
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id, email, emailVerified: true, passwordHash: 'hash', name: id,
    role: legacyRole, roleId, status, createdAt: now, updatedAt: now,
  });
}

/**
 * Wait for any pending fire-and-forget promises (the service uses
 * `void sendEmail(...).catch(...)` so we don't block the user write on SMTP).
 * One microtask flush is enough because the spy resolves synchronously.
 */
async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe('admin-users.service email triggers (Phase 4 B8)', () => {
  let ids: SeededIds;

  beforeEach(async () => {
    ids = await seedRbac();
    sendEmailSpy.mockClear();
  });

  it('sends a suspension email when status moves to suspended', async () => {
    await insertUser('admin-1', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-1', 'target@example.com', 'user', ids.viewerRoleId, 'active');

    const { updateUserAsAdmin } = await import('@/services/admin-users.service');
    await updateUserAsAdmin('target-1', { status: 'suspended' }, 'admin-1');
    await flushMicrotasks();

    const calls = sendEmailSpy.mock.calls;
    const suspensionCall = calls.find((c) =>
      typeof c[0]?.subject === 'string' && c[0].subject.toLowerCase().includes('suspended'),
    );
    expect(suspensionCall).toBeTruthy();
    expect(suspensionCall![0].to).toBe('target@example.com');
    expect(suspensionCall![0].html).toContain('suspended');
  });

  it('sends a reactivation email when status moves back to active', async () => {
    await insertUser('admin-1', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-2', 'target2@example.com', 'user', ids.viewerRoleId, 'suspended');

    const { updateUserAsAdmin } = await import('@/services/admin-users.service');
    await updateUserAsAdmin('target-2', { status: 'active' }, 'admin-1');
    await flushMicrotasks();

    const calls = sendEmailSpy.mock.calls;
    const reactivationCall = calls.find((c) =>
      typeof c[0]?.subject === 'string' && c[0].subject.toLowerCase().includes('active again'),
    );
    expect(reactivationCall).toBeTruthy();
    expect(reactivationCall![0].to).toBe('target2@example.com');
  });

  it('sends a role-change email when role moves between roles', async () => {
    await insertUser('admin-1', 'admin@example.com', 'admin', ids.adminRoleId);
    await insertUser('target-3', 'target3@example.com', 'user', ids.viewerRoleId, 'active');

    const { updateUserAsAdmin } = await import('@/services/admin-users.service');
    await updateUserAsAdmin('target-3', { roleSlug: 'editor' }, 'admin-1');
    await flushMicrotasks();

    const calls = sendEmailSpy.mock.calls;
    const roleCall = calls.find((c) =>
      typeof c[0]?.subject === 'string' && c[0].subject.toLowerCase().includes('role'),
    );
    expect(roleCall).toBeTruthy();
    expect(roleCall![0].to).toBe('target3@example.com');
    expect(roleCall![0].html).toContain('Editor');
    expect(roleCall![0].html).toContain('Viewer');
  });
});

