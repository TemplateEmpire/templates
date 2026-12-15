/**
 * RBAC service — predefined role/permission lookups for Admin Dashboard.
 *
 * Phase 4 B1. Admin Dashboard ships three predefined roles (Admin / Editor / Viewer);
 * custom-role creation is a TP02 feature deliberately out of scope at TL.
 * Routes / middleware should call `userHasPermission(userId, 'users:read')`
 * rather than checking `users.role === 'admin'` going forward.
 *
 * Backwards-compatibility:
 * - `users.role` (varchar) is preserved alongside `users.role_id` (uuid FK)
 *   during the migration window. `getUserPermissions` looks up via role_id
 *   first; if a row has no role_id (legacy data), it falls back to the
 *   varchar value mapped to the canonical predefined slug.
 * - `assignRoleToUser` writes BOTH columns so legacy reads stay correct
 *   while consumers migrate to the relational model.
 *
 * Audit:
 * - `assignRoleToUser` emits `user.role_changed` to audit_log with
 *   `details: { from, to, actor }`. The action is part of the
 *   `AuditAction` union in audit.service.ts.
 */
import { eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  roles,
  permissions,
  rolePermissions,
  users,
} from '@/lib/db/schema';
import { logAction } from '@/services/audit.service';
import { logger } from '@/lib/logger';

export interface RolePermission {
  id: string;
  slug: string;
  label: string;
  group: string;
}

export interface RoleWithPermissions {
  id: string;
  slug: string;
  label: string;
  description: string | null;
  isSystem: boolean;
  permissions: RolePermission[];
}

export interface PermissionRecord {
  id: string;
  slug: string;
  label: string;
  group: string;
}

// Map legacy users.role varchar values to relational role slugs. The
// original auth code only ever wrote 'user' or 'admin'; we map
// 'user' → 'viewer' (least-privilege fallback).
const LEGACY_ROLE_MAP: Record<string, string> = {
  admin: 'admin',
  editor: 'editor',
  viewer: 'viewer',
  user: 'viewer',
};

async function joinPermissionsForRoleIds(
  roleIds: string[],
): Promise<Map<string, RolePermission[]>> {
  const map = new Map<string, RolePermission[]>();
  if (roleIds.length === 0) return map;

  const rows = await db
    .select({
      roleId: rolePermissions.roleId,
      id: permissions.id,
      slug: permissions.slug,
      label: permissions.label,
      group: permissions.group,
    })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(inArray(rolePermissions.roleId, roleIds));

  for (const row of rows) {
    const list = map.get(row.roleId) ?? [];
    list.push({ id: row.id, slug: row.slug, label: row.label, group: row.group });
    map.set(row.roleId, list);
  }
  return map;
}

export async function listRoles(): Promise<RoleWithPermissions[]> {
  const roleRows = await db.select().from(roles);
  const permMap = await joinPermissionsForRoleIds(roleRows.map((r) => r.id));

  return roleRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    label: r.label,
    description: r.description,
    isSystem: r.isSystem,
    permissions: permMap.get(r.id) ?? [],
  }));
}

export async function getRoleBySlug(
  slug: string,
): Promise<RoleWithPermissions | null> {
  const [row] = await db.select().from(roles).where(eq(roles.slug, slug)).limit(1);
  if (!row) return null;

  const permMap = await joinPermissionsForRoleIds([row.id]);
  return {
    id: row.id,
    slug: row.slug,
    label: row.label,
    description: row.description,
    isSystem: row.isSystem,
    permissions: permMap.get(row.id) ?? [],
  };
}

export async function getRoleById(
  id: string,
): Promise<RoleWithPermissions | null> {
  const [row] = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
  if (!row) return null;

  const permMap = await joinPermissionsForRoleIds([row.id]);
  return {
    id: row.id,
    slug: row.slug,
    label: row.label,
    description: row.description,
    isSystem: row.isSystem,
    permissions: permMap.get(row.id) ?? [],
  };
}

export async function listPermissions(): Promise<PermissionRecord[]> {
  return db
    .select({
      id: permissions.id,
      slug: permissions.slug,
      label: permissions.label,
      group: permissions.group,
    })
    .from(permissions);
}

export async function listPermissionsByGroup(): Promise<
  Record<string, Array<{ id: string; slug: string; label: string }>>
> {
  const rows = await listPermissions();
  const grouped: Record<string, Array<{ id: string; slug: string; label: string }>> = {};
  for (const p of rows) {
    const list = grouped[p.group] ?? [];
    list.push({ id: p.id, slug: p.slug, label: p.label });
    grouped[p.group] = list;
  }
  return grouped;
}

/**
 * Returns the permission slugs for the given user.
 *
 * Lookup order:
 * 1. If `users.role_id` is set, join roles → role_permissions → permissions.
 * 2. Otherwise (legacy row), map `users.role` varchar to a predefined slug
 *    via LEGACY_ROLE_MAP and resolve permissions through that role.
 * 3. If neither resolves, returns [].
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  const [u] = await db
    .select({ roleId: users.roleId, role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!u) return [];

  let roleId = u.roleId ?? null;

  if (!roleId) {
    const legacySlug = LEGACY_ROLE_MAP[u.role];
    if (!legacySlug) return [];
    const [r] = await db
      .select({ id: roles.id })
      .from(roles)
      .where(eq(roles.slug, legacySlug))
      .limit(1);
    if (!r) return [];
    roleId = r.id;
  }

  const rows = await db
    .select({ slug: permissions.slug })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(rolePermissions.roleId, roleId));

  return rows.map((row) => row.slug);
}

export async function userHasPermission(
  userId: string,
  permissionSlug: string,
): Promise<boolean> {
  const slugs = await getUserPermissions(userId);
  return slugs.includes(permissionSlug);
}

/**
 * Assign a role to a user. Writes BOTH `users.role_id` (relational) AND
 * `users.role` (legacy varchar) so existing code continues to work
 * unmodified. Records `user.role_changed` to audit_log with from/to/actor.
 *
 * Throws if `roleSlug` is not a known role. Caller is responsible for
 * authorisation (admin UI checks this via `userHasPermission(actor, 'roles:assign')`).
 */
export async function assignRoleToUser(
  userId: string,
  roleSlug: string,
  actorUserId: string,
): Promise<void> {
  const [target] = await db
    .select({ id: users.id, role: users.role, roleId: users.roleId })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!target) {
    throw new Error(`User ${userId} not found`);
  }

  const [role] = await db
    .select({ id: roles.id, slug: roles.slug })
    .from(roles)
    .where(eq(roles.slug, roleSlug))
    .limit(1);
  if (!role) {
    throw new Error(`Role '${roleSlug}' not found`);
  }

  const fromSlug = target.role;
  const toSlug = role.slug;

  // No-op short-circuit when the user is already on this role.
  if (target.roleId === role.id && fromSlug === toSlug) {
    return;
  }

  await db
    .update(users)
    .set({
      roleId: role.id,
      role: role.slug,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(users.id, userId));

  try {
    await logAction({
      userId: actorUserId,
      action: 'user.role_changed',
      entityType: 'user',
      entityId: userId,
      details: { from: fromSlug, to: toSlug, actor: actorUserId },
    });
  } catch (error) {
    // logAction already swallows + logs DB errors. Defensive guard for
    // the unlikely case logAction itself throws.
    logger.error({ err: error, userId, toSlug }, 'Failed to record role change in audit log');
  }
}
