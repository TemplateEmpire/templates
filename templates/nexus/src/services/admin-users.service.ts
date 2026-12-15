/**
 * Admin user-management service — Phase 4 B2.
 *
 * Wraps the writes the admin UI performs on other users: invite, profile/role/
 * status edits, force-logout, soft-delete, password-reset trigger, login-
 * activity readback, and per-user session listing.
 *
 * Authorisation contract:
 * - Each method takes an `actorUserId` and (re-)checks the actor has the
 *   required permission slug via `userHasPermission`. Routes ALSO gate at the
 *   handler edge via `requirePermission` — defence-in-depth, so a future
 *   route that forgets to gate cannot escalate by calling the service.
 * - Throws `ForbiddenError` (403) on permission failure — same shape the API
 *   utils already maps to JSON.
 *
 * Audit contract:
 * - Every WRITE writes one or more `audit_log` rows with `actor` set in the
 *   `details` payload. Failure to write the audit row never blocks the user
 *   action — `logAction` already swallows DB errors and logs them.
 */
import { v4 as uuidv4 } from 'uuid';
import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  users,
  sessions,
  invitationTokens,
  passwordResets,
  auditLog,
  roles,
} from '@/lib/db/schema';
import { generateToken, hashToken } from '@/lib/auth/hash';
import {
  sendEmail,
  inviteEmail,
  passwordResetEmail,
  accountSuspensionEmail,
  accountReactivationEmail,
  roleChangedEmail,
} from '@/lib/email';
import {
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
} from '@/lib/errors';
import { logger } from '@/lib/logger';
import { logAction } from '@/services/audit.service';
import { createNotification } from '@/services/notification.service';
import {
  assignRoleToUser,
  getRoleBySlug,
  userHasPermission,
} from '@/services/rbac.service';
import type {
  AdminRoleSlug,
  AdminUserStatus,
} from '@/validators/admin-users.schema';

// ─── Types ──────────────────────────────────────────────

export interface AdminUserSummary {
  id: string;
  email: string;
  name: string;
  role: string;
  status: AdminUserStatus;
  emailVerified: boolean;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface AdminUserDetail extends AdminUserSummary {
  bio: string | null;
  hasPassword: boolean;
  lockedUntil: string | null;
  deletedAt: string | null;
}

export interface InviteUserOptions {
  email: string;
  name?: string;
  roleSlug: AdminRoleSlug;
  invitedByUserId: string;
}

export interface UpdateUserAsAdminPatches {
  name?: string;
  roleSlug?: AdminRoleSlug;
  status?: AdminUserStatus;
}

export interface LoginActivityEntry {
  id: string;
  action: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  details: Record<string, unknown> | null;
}

export interface AdminSessionEntry {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: string;
  createdAt: string;
}

// ─── Helpers ────────────────────────────────────────────

async function ensurePermission(actorUserId: string, slug: string): Promise<void> {
  const allowed = await userHasPermission(actorUserId, slug);
  if (!allowed) {
    throw new ForbiddenError('Insufficient permissions');
  }
}

function safeJsonParse<T>(value: string | null): T | null {
  if (value === null) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

// ─── Reads ──────────────────────────────────────────────

export async function getUserDetail(
  userId: string,
  actorUserId: string,
): Promise<AdminUserDetail> {
  await ensurePermission(actorUserId, 'users:read');

  const [row] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      bio: users.bio,
      role: users.role,
      status: users.status,
      emailVerified: users.emailVerified,
      avatarUrl: users.avatarUrl,
      passwordHash: users.passwordHash,
      lockedUntil: users.lockedUntil,
      deletedAt: users.deletedAt,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!row) {
    throw new NotFoundError('User', userId);
  }

  const lastLoginAt = await getLastLoginAt(userId);

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    bio: row.bio,
    role: row.role,
    status: row.status as AdminUserStatus,
    emailVerified: row.emailVerified,
    avatarUrl: row.avatarUrl,
    hasPassword: row.passwordHash !== null,
    lockedUntil: row.lockedUntil,
    deletedAt: row.deletedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    lastLoginAt,
  };
}

async function getLastLoginAt(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ createdAt: auditLog.createdAt })
    .from(auditLog)
    .where(and(eq(auditLog.userId, userId), eq(auditLog.action, 'user.login')))
    .orderBy(desc(auditLog.createdAt))
    .limit(1);
  return row?.createdAt ?? null;
}

const LOGIN_ACTIVITY_ACTIONS = [
  'user.login',
  'user.login_failed',
  'user.logout',
] as const;

export async function getLoginActivity(
  userId: string,
  limit: number,
  actorUserId: string,
): Promise<LoginActivityEntry[]> {
  await ensurePermission(actorUserId, 'audit:read');

  // Sanity: ensure target exists. NotFoundError exposes nothing identifying.
  const [exists] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!exists) {
    throw new NotFoundError('User', userId);
  }

  const safeLimit = Math.max(1, Math.min(limit || 30, 100));

  const rows = await db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      ipAddress: auditLog.ipAddress,
      userAgent: auditLog.userAgent,
      createdAt: auditLog.createdAt,
      details: auditLog.details,
    })
    .from(auditLog)
    .where(
      and(
        eq(auditLog.userId, userId),
        inArray(auditLog.action, LOGIN_ACTIVITY_ACTIONS as readonly string[]),
      ),
    )
    .orderBy(desc(auditLog.createdAt))
    .limit(safeLimit);

  return rows.map((row) => ({
    id: row.id,
    action: row.action,
    ipAddress: row.ipAddress,
    userAgent: row.userAgent,
    createdAt: row.createdAt,
    details: safeJsonParse<Record<string, unknown>>(row.details),
  }));
}

export async function getActiveSessions(
  userId: string,
  actorUserId: string,
): Promise<AdminSessionEntry[]> {
  await ensurePermission(actorUserId, 'security:read');

  const [exists] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!exists) {
    throw new NotFoundError('User', userId);
  }

  const rows = await db
    .select({
      id: sessions.id,
      userAgent: sessions.userAgent,
      ipAddress: sessions.ipAddress,
      expiresAt: sessions.expiresAt,
      createdAt: sessions.createdAt,
    })
    .from(sessions)
    .where(
      and(
        eq(sessions.userId, userId),
        sql`${sessions.expiresAt} > now()`,
      ),
    )
    .orderBy(desc(sessions.createdAt));

  return rows;
}

// ─── Writes ─────────────────────────────────────────────

const INVITE_EXPIRY_DAYS = 7;

export interface InviteResult {
  userId: string;
  inviteUrl: string;
}

/**
 * Invite a new user. Creates a row with `status='pending'`, no password hash,
 * and an invitation token that the invitee can consume to set their password.
 *
 * Conflict path: if the email already exists AND the existing row is not soft-
 * deleted, throws ConflictError. (We deliberately do NOT silently re-invite —
 * the admin should see the existing row in the table and invoke
 * "reset password" instead.)
 */
export async function inviteUser(
  options: InviteUserOptions,
): Promise<InviteResult> {
  await ensurePermission(options.invitedByUserId, 'users:invite');

  const role = await getRoleBySlug(options.roleSlug);
  if (!role) {
    throw new ValidationError([{ field: 'roleSlug', message: 'Unknown role' }]);
  }

  const email = options.email.trim().toLowerCase();

  const newUserId = uuidv4();
  const inviteToken = generateToken();
  const tokenHash = hashToken(inviteToken);
  const now = nowIso();
  const expiresAt = new Date(
    Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: users.id, deletedAt: users.deletedAt })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing && existing.deletedAt === null) {
      throw new ConflictError('EMAIL_EXISTS', 'A user with that email already exists');
    }

    await tx.insert(users).values({
      id: newUserId,
      email,
      emailVerified: false,
      passwordHash: null,
      name: options.name ?? email.split('@')[0] ?? 'New user',
      role: role.slug,
      roleId: role.id,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(invitationTokens).values({
      id: uuidv4(),
      userId: newUserId,
      tokenHash,
      expiresAt,
      createdAt: now,
    });
  });

  await logAction({
    userId: options.invitedByUserId,
    action: 'user.invited',
    entityType: 'user',
    entityId: newUserId,
    details: {
      email,
      roleSlug: role.slug,
      actor: options.invitedByUserId,
    },
  });

  // Phase 4 B6 — surface the invite as an in-app notification on the
  // invitee's bell. They won't see it until first login (no session yet),
  // but it persists so the welcome moment carries context.
  try {
    await createNotification(
      newUserId,
      'system',
      `Welcome to the team`,
      `You've been invited as ${role.label}. Complete your profile to get started.`,
      '/settings',
    );
  } catch (err) {
    // Notification write must never block invite flow.
    logger.error({ err, userId: newUserId }, 'Failed to write invite notification');
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const inviteUrl = `${appUrl}/accept-invite?token=${inviteToken}`;
  const inviterName = await getUserName(options.invitedByUserId);

  void sendEmail({
    to: email,
    ...inviteEmail(inviteUrl, inviterName, role.label),
  }).catch((err) => {
    logger.error({ err, to: email }, 'Failed to send invitation email');
  });

  return { userId: newUserId, inviteUrl };
}

async function getUserName(userId: string): Promise<string> {
  const [row] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.name ?? 'An administrator';
}

async function getUserEmail(userId: string): Promise<string | null> {
  const [row] = await db
    .select({ email: users.email, deletedAt: users.deletedAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!row || row.deletedAt !== null) return null;
  // Anonymised soft-deleted rows shouldn't receive transactional mail; the
  // soft-delete flow rewrites the email to the synthetic `*@deleted.invalid`
  // domain — guard against any path that managed to slip past the deletedAt
  // check above.
  if (row.email.endsWith('@deleted.invalid')) return null;
  return row.email;
}

/**
 * Update name / role / status as admin. Each field is diffed and audit-logged
 * separately:
 *   - name change       → `user.profile_updated_by_admin`
 *   - role change       → `user.role_changed` (delegated to assignRoleToUser)
 *   - status change     → `user.status_changed`
 */
export async function updateUserAsAdmin(
  userId: string,
  patches: UpdateUserAsAdminPatches,
  actorUserId: string,
): Promise<AdminUserDetail> {
  await ensurePermission(actorUserId, 'users:write');

  const [target] = await db
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      roleId: users.roleId,
      status: users.status,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!target) {
    throw new NotFoundError('User', userId);
  }

  // Resolve the human-readable label of the user's CURRENT role from the
  // roles table (not the legacy `users.role` varchar, which can be one of
  // the back-compat slugs like 'user' that don't appear in the role label
  // column). Used by the role-change email so the "from -> to" line reads
  // "Viewer -> Editor" rather than "user -> Editor".
  let oldRoleLabel = target.role;
  if (target.roleId) {
    const [oldRoleRow] = await db
      .select({ label: roles.label })
      .from(roles)
      .where(eq(roles.id, target.roleId))
      .limit(1);
    if (oldRoleRow) oldRoleLabel = oldRoleRow.label;
  }

  // Role change requires its own permission slug (roles:assign). Without
  // it, silently drop the role patch — let the rest of the patch through.
  let roleChangeAllowed = true;
  if (patches.roleSlug !== undefined && patches.roleSlug !== target.role) {
    roleChangeAllowed = await userHasPermission(actorUserId, 'roles:assign');
    if (!roleChangeAllowed) {
      throw new ForbiddenError('Insufficient permissions to change role');
    }
  }

  const now = nowIso();
  const updates: Record<string, unknown> = { updatedAt: now };
  let nameChanged = false;
  let statusChanged = false;
  let roleChanged = false;

  if (patches.name !== undefined && patches.name !== target.name) {
    updates.name = patches.name;
    nameChanged = true;
  }
  const oldStatus = target.status as AdminUserStatus;
  if (patches.status !== undefined && patches.status !== target.status) {
    updates.status = patches.status;
    statusChanged = true;
  }

  // Apply the name/status update first (single SQL) so role change has the
  // most up-to-date base row. Role change writes both columns in its own SQL.
  if (nameChanged || statusChanged) {
    await db.update(users).set(updates).where(eq(users.id, userId));
  }

  if (patches.roleSlug !== undefined && patches.roleSlug !== target.role) {
    await assignRoleToUser(userId, patches.roleSlug, actorUserId);
    roleChanged = true;
  }

  if (nameChanged) {
    await logAction({
      userId: actorUserId,
      action: 'user.profile_updated_by_admin',
      entityType: 'user',
      entityId: userId,
      details: {
        field: 'name',
        from: target.name,
        to: patches.name,
        actor: actorUserId,
      },
    });
  }

  if (statusChanged) {
    await logAction({
      userId: actorUserId,
      action: 'user.status_changed',
      entityType: 'user',
      entityId: userId,
      details: {
        from: oldStatus,
        to: patches.status,
        actor: actorUserId,
      },
    });
    // Notify the target user of their account-status transition.
    // 'security' type — status changes (suspend/reactivate) are
    // security-relevant and the developer's pref UI groups them with security
    // alerts. Suspended users won't see it until they're reactivated, but
    // the row exists for forensic completeness.
    try {
      const statusMessages: Record<AdminUserStatus, { title: string; body: string }> = {
        active: {
          title: 'Account reactivated',
          body: 'Your account has been reactivated. You can sign in again.',
        },
        suspended: {
          title: 'Account suspended',
          body: 'Your account has been suspended. Contact support if you believe this is an error.',
        },
        pending: {
          title: 'Account set to pending',
          body: 'Your account is pending. You will be notified when it is activated.',
        },
      };
      const newStatus = patches.status;
      const msg = newStatus ? statusMessages[newStatus] : undefined;
      if (msg) {
        await createNotification(userId, 'security', msg.title, msg.body, '/settings');
      }
    } catch (err) {
      logger.error({ err, userId }, 'Failed to write status-change notification');
    }
    // Phase 4 B8 — out-of-band email so the user finds out even when their
    // sessions are revoked (suspension) or they haven't logged in for a
    // while (reactivation). Email send is fire-and-forget — never block the
    // status-change flow on SMTP availability.
    try {
      const targetEmail = await getUserEmail(userId);
      const targetName = await getUserName(userId);
      if (targetEmail) {
        if (patches.status === 'suspended') {
          void sendEmail({
            to: targetEmail,
            ...accountSuspensionEmail(targetName),
          }).catch((err) =>
            logger.error({ err, to: targetEmail }, 'Failed to send suspension email'),
          );
        } else if (patches.status === 'active' && oldStatus !== 'active') {
          const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
          void sendEmail({
            to: targetEmail,
            ...accountReactivationEmail(targetName, `${appUrl}/login`),
          }).catch((err) =>
            logger.error({ err, to: targetEmail }, 'Failed to send reactivation email'),
          );
        }
      }
    } catch (err) {
      logger.error({ err, userId }, 'Failed to enqueue status-change email');
    }
    // Suspending revokes all sessions immediately — a suspended user must
    // not be able to keep using the app on a stale token.
    if (patches.status === 'suspended') {
      await revokeAllSessionsInternal(userId, actorUserId, 'suspension');
    }
  }

  if (roleChanged) {
    // Notify the target user that their permission level changed.
    // `oldRoleLabel` was resolved before the update via target.roleId, so it
    // reflects the role the user came FROM.
    let newRoleLabel = patches.roleSlug as string;
    try {
      const newRole = await getRoleBySlug(patches.roleSlug as string);
      newRoleLabel = newRole?.label ?? (patches.roleSlug as string);
      await createNotification(
        userId,
        'security',
        'Role updated',
        `Your role has been changed to ${newRoleLabel}. Some features may now be available or restricted.`,
        '/settings',
      );
    } catch (err) {
      logger.error({ err, userId }, 'Failed to write role-change notification');
    }
    // Phase 4 B8 — email the target user so they discover the role change
    // even if they haven't signed in since. Failure to send must not block
    // the admin's update.
    try {
      const targetEmail = await getUserEmail(userId);
      const targetName = await getUserName(userId);
      if (targetEmail) {
        void sendEmail({
          to: targetEmail,
          ...roleChangedEmail(targetName, oldRoleLabel, newRoleLabel),
        }).catch((err) =>
          logger.error({ err, to: targetEmail }, 'Failed to send role-change email'),
        );
      }
    } catch (err) {
      logger.error({ err, userId }, 'Failed to enqueue role-change email');
    }
  }

  // Side-effect: log a no-op call so the caller can distinguish fully-no-op
  // updates from real ones (debugging-friendly).
  if (!nameChanged && !statusChanged && !roleChanged) {
    logger.debug({ userId, actorUserId }, 'updateUserAsAdmin called with no changes');
  }

  return getUserDetail(userId, actorUserId);
}

/**
 * Force-logout — revoke every active session for the target user. Used by
 * security responders when an account is suspected compromised. Audit-logged
 * so the record exists if anyone questions why a user was kicked.
 */
export async function forceLogoutUser(
  userId: string,
  actorUserId: string,
): Promise<{ revokedCount: number }> {
  await ensurePermission(actorUserId, 'security:force-logout');
  return revokeAllSessionsInternal(userId, actorUserId, 'force-logout');
}

async function revokeAllSessionsInternal(
  userId: string,
  actorUserId: string,
  reason: string,
): Promise<{ revokedCount: number }> {
  const result = await db
    .delete(sessions)
    .where(eq(sessions.userId, userId))
    .returning({ id: sessions.id });
  const revokedCount = result.length;

  await logAction({
    userId: actorUserId,
    action: 'user.session_revoked',
    entityType: 'user',
    entityId: userId,
    details: {
      reason,
      revokedCount,
      actor: actorUserId,
      scope: 'all',
    },
  });
  return { revokedCount };
}

export async function revokeOneSession(
  userId: string,
  sessionId: string,
  actorUserId: string,
): Promise<{ revoked: true }> {
  await ensurePermission(actorUserId, 'security:force-logout');

  const result = await db
    .delete(sessions)
    .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)))
    .returning({ id: sessions.id });

  if (result.length === 0) {
    throw new NotFoundError('Session', sessionId);
  }

  await logAction({
    userId: actorUserId,
    action: 'user.session_revoked',
    entityType: 'user',
    entityId: userId,
    details: {
      reason: 'manual',
      revokedCount: 1,
      actor: actorUserId,
      scope: 'single',
      sessionId,
    },
  });

  return { revoked: true as const };
}

/**
 * Soft-delete (right to erasure). Mirrors the self-service flow in
 * /api/account/delete: anonymises PII so the row is no longer identifying,
 * sets `deletedAt` for the grace-window cleanup sweep, revokes all sessions.
 */
export async function softDeleteUser(
  userId: string,
  actorUserId: string,
): Promise<{ deleted: true }> {
  await ensurePermission(actorUserId, 'users:delete');

  if (userId === actorUserId) {
    throw new ValidationError([
      { field: 'userId', message: 'Admins cannot delete their own account from this surface' },
    ]);
  }

  const [target] = await db
    .select({ id: users.id, deletedAt: users.deletedAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!target) {
    throw new NotFoundError('User', userId);
  }
  if (target.deletedAt !== null) {
    // Idempotent: already soft-deleted is a no-op success.
    return { deleted: true as const };
  }

  const now = nowIso();
  const anonymisedEmail = `deleted-${userId}@deleted.invalid`;

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        deletedAt: now,
        email: anonymisedEmail,
        name: '[deleted]',
        bio: null,
        avatarUrl: null,
        passwordHash: null,
        failedLoginCount: 0,
        lockedUntil: null,
        emailVerified: false,
        status: 'suspended',
        updatedAt: now,
      })
      .where(eq(users.id, userId));
    await tx.delete(sessions).where(eq(sessions.userId, userId));
  });

  await logAction({
    userId: actorUserId,
    action: 'user.delete',
    entityType: 'user',
    entityId: userId,
    details: {
      method: 'admin_soft_delete',
      actor: actorUserId,
    },
  });

  return { deleted: true as const };
}

/**
 * Trigger a password-reset email for the target user. Uses the same row
 * primitive (`password_resets`) the self-service forgot-password flow uses,
 * so the existing /reset-password page consumes it unmodified.
 */
export async function triggerPasswordResetForUser(
  userId: string,
  actorUserId: string,
): Promise<{ sent: true }> {
  await ensurePermission(actorUserId, 'users:write');

  const [target] = await db
    .select({ id: users.id, email: users.email, deletedAt: users.deletedAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!target || target.deletedAt !== null) {
    throw new NotFoundError('User', userId);
  }

  const token = generateToken();
  const now = nowIso();
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  await db.transaction(async (tx) => {
    // Cleanup old tokens (mirror the forgot-password flow)
    await tx.delete(passwordResets).where(eq(passwordResets.userId, userId));
    await tx.insert(passwordResets).values({
      id: uuidv4(),
      userId,
      tokenHash: hashToken(token),
      expiresAt,
      createdAt: now,
    });
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const resetUrl = `${appUrl}/reset-password?token=${token}`;

  void sendEmail({ to: target.email, ...passwordResetEmail(resetUrl) }).catch(
    (err) => {
      logger.error(
        { err, to: target.email },
        'Failed to send admin-triggered password reset email',
      );
    },
  );

  await logAction({
    userId: actorUserId,
    action: 'user.password.reset',
    entityType: 'user',
    entityId: userId,
    details: { triggeredBy: 'admin', actor: actorUserId },
  });

  return { sent: true as const };
}

// ─── Bulk operations (Phase 4 B3) ──────────────────────

/**
 * Hard cap on the number of ids any single bulk request may carry. Keeps the
 * IN-list bounded server-side; the UI surfaces "X of N — refine filters to act
 * on more" when the active filter total exceeds this cap.
 */
export const BULK_OP_CAP = 100;

export interface BulkOpFailure {
  id: string;
  reason: string;
}

export interface BulkOpResult {
  processed: number;
  failed: BulkOpFailure[];
}

/**
 * Idempotent bulk status change. Refuses the entire batch if it includes the
 * actor's own id (no self-suspend in bulk — mirrors the singular path's
 * self-delete guard at the route level). Suspending also revokes every active
 * session for each affected user, mirroring `updateUserAsAdmin`.
 *
 * Per-row failures (e.g. user already at target status, soft-deleted) are
 * surfaced via `result.failed[]` rather than aborting the whole batch — the
 * admin UI can show a partial-success toast.
 */
export async function bulkUpdateUserStatus(
  ids: string[],
  status: AdminUserStatus,
  actorUserId: string,
): Promise<BulkOpResult> {
  await ensurePermission(actorUserId, 'users:write');

  const unique = Array.from(new Set(ids));
  if (unique.length === 0) {
    throw new ValidationError([{ field: 'ids', message: 'At least one id is required' }]);
  }
  if (unique.length > BULK_OP_CAP) {
    throw new ValidationError([
      { field: 'ids', message: `Bulk operations are capped at ${BULK_OP_CAP} ids` },
    ]);
  }
  if (unique.includes(actorUserId)) {
    throw new ValidationError([
      { field: 'ids', message: 'Admins cannot include their own account in a bulk operation' },
    ]);
  }

  const targets = await db
    .select({ id: users.id, status: users.status, deletedAt: users.deletedAt })
    .from(users)
    .where(inArray(users.id, unique));

  const targetMap = new Map(targets.map((t) => [t.id, t]));
  const failed: BulkOpFailure[] = [];
  const toUpdate: Array<{ id: string; oldStatus: string }> = [];

  for (const id of unique) {
    const t = targetMap.get(id);
    if (!t) {
      failed.push({ id, reason: 'not_found' });
      continue;
    }
    if (t.deletedAt !== null) {
      failed.push({ id, reason: 'deleted' });
      continue;
    }
    if (t.status === status) {
      failed.push({ id, reason: 'no_change' });
      continue;
    }
    toUpdate.push({ id, oldStatus: t.status });
  }

  if (toUpdate.length === 0) {
    return { processed: 0, failed };
  }

  const now = nowIso();
  const updateIds = toUpdate.map((t) => t.id);

  await db
    .update(users)
    .set({ status, updatedAt: now })
    .where(inArray(users.id, updateIds));

  // Suspending must revoke sessions immediately. Mirrors updateUserAsAdmin.
  if (status === 'suspended') {
    await db.delete(sessions).where(inArray(sessions.userId, updateIds));
  }

  // One audit row per affected user so the timeline reads naturally per-user.
  for (const t of toUpdate) {
    await logAction({
      userId: actorUserId,
      action: 'user.status_changed',
      entityType: 'user',
      entityId: t.id,
      details: {
        from: t.oldStatus,
        to: status,
        actor: actorUserId,
        bulk: true,
      },
    });
  }

  if (status === 'suspended') {
    await logAction({
      userId: actorUserId,
      action: 'user.session_revoked',
      entityType: 'user',
      entityId: actorUserId,
      details: {
        reason: 'bulk_suspension',
        revokedUserIds: updateIds,
        actor: actorUserId,
        scope: 'bulk',
      },
    });
  }

  return { processed: toUpdate.length, failed };
}

/**
 * Bulk soft-delete. Same self-exclusion + cap rules as bulk status change.
 * Already-deleted rows are reported as `failed[].reason='deleted'` (idempotent
 * skip, not an error). Each successful deletion writes an `audit_log` row.
 */
export async function bulkSoftDeleteUsers(
  ids: string[],
  actorUserId: string,
): Promise<BulkOpResult> {
  await ensurePermission(actorUserId, 'users:delete');

  const unique = Array.from(new Set(ids));
  if (unique.length === 0) {
    throw new ValidationError([{ field: 'ids', message: 'At least one id is required' }]);
  }
  if (unique.length > BULK_OP_CAP) {
    throw new ValidationError([
      { field: 'ids', message: `Bulk operations are capped at ${BULK_OP_CAP} ids` },
    ]);
  }
  if (unique.includes(actorUserId)) {
    throw new ValidationError([
      { field: 'ids', message: 'Admins cannot include their own account in a bulk operation' },
    ]);
  }

  const targets = await db
    .select({ id: users.id, deletedAt: users.deletedAt })
    .from(users)
    .where(inArray(users.id, unique));

  const targetMap = new Map(targets.map((t) => [t.id, t]));
  const failed: BulkOpFailure[] = [];
  const toDelete: string[] = [];

  for (const id of unique) {
    const t = targetMap.get(id);
    if (!t) {
      failed.push({ id, reason: 'not_found' });
      continue;
    }
    if (t.deletedAt !== null) {
      failed.push({ id, reason: 'already_deleted' });
      continue;
    }
    toDelete.push(id);
  }

  if (toDelete.length === 0) {
    return { processed: 0, failed };
  }

  const now = nowIso();

  await db.transaction(async (tx) => {
    // Anonymise PII per row (emails are unique, so each row gets a unique
    // synthetic email derived from its id — same pattern as `softDeleteUser`).
    for (const id of toDelete) {
      const anonymisedEmail = `deleted-${id}@deleted.invalid`;
      await tx
        .update(users)
        .set({
          deletedAt: now,
          email: anonymisedEmail,
          name: '[deleted]',
          bio: null,
          avatarUrl: null,
          passwordHash: null,
          failedLoginCount: 0,
          lockedUntil: null,
          emailVerified: false,
          status: 'suspended',
          updatedAt: now,
        })
        .where(eq(users.id, id));
    }
    await tx.delete(sessions).where(inArray(sessions.userId, toDelete));
  });

  for (const id of toDelete) {
    await logAction({
      userId: actorUserId,
      action: 'user.delete',
      entityType: 'user',
      entityId: id,
      details: {
        method: 'admin_bulk_soft_delete',
        actor: actorUserId,
        bulk: true,
      },
    });
  }

  return { processed: toDelete.length, failed };
}

// ─── Role usage counts (for the /roles page card grid) ──

export interface RoleUsageRow {
  roleId: string;
  slug: string;
  count: number;
}

export async function getRoleUsageCounts(): Promise<RoleUsageRow[]> {
  const rows = await db
    .select({
      roleId: users.roleId,
      slug: roles.slug,
      count: sql<number>`count(${users.id})::int`,
    })
    .from(users)
    .leftJoin(roles, eq(users.roleId, roles.id))
    .where(isNull(users.deletedAt))
    .groupBy(users.roleId, roles.slug);

  return rows
    .filter((r): r is { roleId: string; slug: string; count: number } => r.roleId !== null && r.slug !== null)
    .map((r) => ({ roleId: r.roleId, slug: r.slug, count: r.count }));
}
