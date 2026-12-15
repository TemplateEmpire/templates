/**
 * Self-scoped account security helpers — Phase 4 B7.
 *
 * Distinct from `admin-users.service.ts`'s session helpers, which require
 * `security:read` because they're for admins viewing OTHER users. The
 * functions here all operate on `session.userId === target.userId` and so
 * require nothing more than an authenticated session.
 *
 * Powers /security — Active Sessions, Recent Login Activity, and the
 * password-policy summary read from systemSettings.
 */
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { sessions, auditLog } from '@/lib/db/schema';
import { logAction } from '@/services/audit.service';
import { getSetting } from '@/services/settings.service';

export interface SelfSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
  current: boolean;
}

export async function listOwnSessions(
  userId: string,
  currentSessionId: string | null,
): Promise<SelfSession[]> {
  const rows = await db
    .select({
      id: sessions.id,
      userAgent: sessions.userAgent,
      ipAddress: sessions.ipAddress,
      createdAt: sessions.createdAt,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), sql`${sessions.expiresAt} > now()`))
    .orderBy(desc(sessions.createdAt));
  return rows.map((r) => ({
    ...r,
    current: r.id === currentSessionId,
  }));
}

/**
 * Revoke one of the caller's own sessions. Throws nothing if the session
 * doesn't exist (idempotent) — but does NOT delete sessions belonging to
 * a different user (the WHERE clause includes both user_id and id).
 */
export async function revokeOwnSession(
  userId: string,
  sessionId: string,
  meta: { ipAddress?: string; userAgent?: string } = {},
): Promise<void> {
  const result = await db
    .delete(sessions)
    .where(and(eq(sessions.userId, userId), eq(sessions.id, sessionId)))
    .returning({ id: sessions.id });

  if (result.length > 0) {
    try {
      await logAction({
        userId,
        action: 'user.session_revoked',
        entityType: 'session',
        entityId: sessionId,
        details: { actor: userId, target: userId, reason: 'self-revocation' },
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      });
    } catch {
      // Audit failure must not abort the revocation; logged inside logAction.
    }
  }
}

/**
 * Last N login events for the requesting user. Used by the /security
 * "Recent activity" panel — restricted to the auth-related actions so a
 * curious viewer can't read unrelated audit rows that happen to be tied
 * to their userId.
 */
export interface LoginEvent {
  id: string;
  action: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

const LOGIN_ACTIONS: ReadonlyArray<string> = [
  'user.login',
  'user.login_failed',
  'user.logout',
  'user.password.change',
  'user.password.reset',
];

export async function listOwnRecentLoginActivity(
  userId: string,
  limit = 10,
): Promise<LoginEvent[]> {
  const safeLimit = Math.min(Math.max(1, limit), 50);
  const rows = await db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      ipAddress: auditLog.ipAddress,
      userAgent: auditLog.userAgent,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .where(
      and(eq(auditLog.userId, userId), inArray(auditLog.action, LOGIN_ACTIONS as string[])),
    )
    .orderBy(desc(auditLog.createdAt))
    .limit(safeLimit);
  return rows;
}

export interface PasswordPolicySummary {
  minLength: number;
  requireStrong: boolean;
  failedLoginLockoutThreshold: number;
  sessionMaxIdleMinutes: number;
}

export async function getPasswordPolicySummary(): Promise<PasswordPolicySummary> {
  const [minLength, requireStrong, lockout, idle] = await Promise.all([
    getSetting<number>('security.password_min_length'),
    getSetting<boolean>('security.require_strong_password'),
    getSetting<number>('security.failed_login_lockout_threshold'),
    getSetting<number>('security.session_max_idle_minutes'),
  ]);
  return {
    minLength: typeof minLength === 'number' ? minLength : 12,
    requireStrong: typeof requireStrong === 'boolean' ? requireStrong : true,
    failedLoginLockoutThreshold: typeof lockout === 'number' ? lockout : 5,
    sessionMaxIdleMinutes: typeof idle === 'number' ? idle : 30,
  };
}
