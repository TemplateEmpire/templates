import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import { notifications, notificationPreferences, users } from '@/lib/db/schema';
import { eq, and, sql, count, isNull } from 'drizzle-orm';
import { sendEmail } from '@/lib/email';
import { eventBus } from '@/lib/events/bus';

const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  security: 'Security Alerts',
  system: 'System Notifications',
  product: 'Product Updates',
  marketing: 'Marketing',
  // Social / Community social events
  social_follow: 'New followers',
  social_like: 'Likes on your posts',
  social_comment: 'Comments on your posts',
  social_reply: 'Replies to your comments',
  social_mention: 'Mentions of you',
  social_repost: 'Reposts of your posts',
};

export interface NotificationEvent {
  id: string;
  type: string;
  title: string;
  body: string | null;
  actionUrl: string | null;
  readAt: string | null;
  createdAt: string;
}

export function notificationChannel(userId: string): string {
  return `notifications:user:${userId}`;
}

export async function createNotification(
  userId: string,
  type: string,
  title: string,
  body?: string,
  actionUrl?: string,
) {
  const id = uuidv4();
  const now = new Date().toISOString();

  await db.insert(notifications)
    .values({ id, userId, type, title, body: body ?? null, actionUrl: actionUrl ?? null, createdAt: now });

  const event: NotificationEvent = {
    id,
    type,
    title,
    body: body ?? null,
    actionUrl: actionUrl ?? null,
    readAt: null,
    createdAt: now,
  };
  eventBus.publish(notificationChannel(userId), event);

  return { id, type, title, body: body ?? null, actionUrl: actionUrl ?? null, createdAt: now };
}

/**
 * Best-effort notification emit that respects the recipient's preferences.
 *
 * Skips when:
 *   - recipient === actor (no self-notifications)
 *   - recipient has a preference row with inAppEnabled=false for this type
 *   - the insert fails for any reason (logged, not rethrown — notifications
 *     are a side-effect and must never block the primary action)
 */
export async function notifyIfInAppEnabled(
  recipientId: string,
  actorId: string | null,
  type: string,
  title: string,
  body?: string,
  actionUrl?: string,
): Promise<void> {
  if (actorId !== null && actorId === recipientId) return;

  try {
    const [pref] = await db
      .select({ inAppEnabled: notificationPreferences.inAppEnabled })
      .from(notificationPreferences)
      .where(
        and(
          eq(notificationPreferences.userId, recipientId),
          eq(notificationPreferences.notificationType, type),
        ),
      )
      .limit(1);

    // Absent preference row = default-on (same convention as getPreferences()).
    if (pref && pref.inAppEnabled === false) return;

    await createNotification(recipientId, type, title, body, actionUrl);
  } catch {
    // Swallow — notifications are best-effort and must not break user actions.
    // Error is logged by the DB layer; no need to surface here.
  }
}

/**
 * Best-effort email notification that respects the recipient's email preference.
 * Mirrors the pattern of notifyIfInAppEnabled but triggers sendEmail instead.
 * Errors are swallowed — email is never allowed to break the primary action.
 */
export async function notifyIfEmailEnabled(
  recipientId: string,
  actorId: string | null,
  notificationType: string,
  emailOptions: { subject: string; html: string },
): Promise<void> {
  if (actorId !== null && actorId === recipientId) return;

  try {
    const [pref] = await db
      .select({ emailEnabled: notificationPreferences.emailEnabled })
      .from(notificationPreferences)
      .where(
        and(
          eq(notificationPreferences.userId, recipientId),
          eq(notificationPreferences.notificationType, notificationType),
        ),
      )
      .limit(1);

    if (pref && pref.emailEnabled === false) return;

    const [recipient] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, recipientId))
      .limit(1);

    if (!recipient) return;

    await sendEmail({ to: recipient.email, ...emailOptions });
  } catch {
    // Best-effort — swallow all errors.
  }
}

export async function listNotifications(userId: string, unread: boolean, limit: number, cursor?: string) {
  const conditions = [eq(notifications.userId, userId)];

  if (unread) {
    conditions.push(isNull(notifications.readAt));
  }
  if (cursor) {
    const separatorIdx = cursor.indexOf('|');
    if (separatorIdx > 0) {
      const cursorDate = cursor.slice(0, separatorIdx);
      const cursorId = cursor.slice(separatorIdx + 1);
      conditions.push(
        sql`(${notifications.createdAt} < ${cursorDate} OR (${notifications.createdAt} = ${cursorDate} AND ${notifications.id} < ${cursorId}))`,
      );
    }
  }

  const items = await db
    .select()
    .from(notifications)
    .where(and(...conditions))
    .orderBy(sql`${notifications.createdAt} DESC, ${notifications.id} DESC`)
    .limit(limit + 1);

  const hasMore = items.length > limit;
  if (hasMore) items.pop();

  const [unreadCount] = await db
    .select({ count: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
    .limit(1);

  const lastItem = hasMore && items.length > 0 ? items[items.length - 1]! : null;

  return {
    items: items.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      body: n.body,
      actionUrl: n.actionUrl,
      readAt: n.readAt,
      createdAt: n.createdAt,
    })),
    unreadCount: unreadCount?.count ?? 0,
    meta: {
      hasMore,
      nextCursor: lastItem ? `${lastItem.createdAt}|${lastItem.id}` : undefined,
    },
  };
}

export async function markRead(userId: string, notificationId: string): Promise<boolean> {
  const result = await db
    .update(notifications)
    .set({ readAt: new Date().toISOString() })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)))
    .returning({ id: notifications.id });

  return result.length > 0;
}

export async function markAllRead(userId: string): Promise<number> {
  const result = await db
    .update(notifications)
    .set({ readAt: new Date().toISOString() })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
    .returning({ id: notifications.id });

  return result.length;
}

export async function getPreferences(userId: string) {
  const prefs = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId));

  // Self-heal missing preference rows — covers both first-run (zero rows) and
  // upgrade paths (older users missing rows for newly-added notification types).
  const existingTypes = new Set(prefs.map((p) => p.notificationType));
  const missingTypes = Object.keys(NOTIFICATION_TYPE_LABELS).filter((t) => !existingTypes.has(t));

  if (missingTypes.length > 0) {
    const now = new Date().toISOString();
    await db.transaction(async (tx) => {
      for (const notificationType of missingTypes) {
        await tx.insert(notificationPreferences)
          .values({ id: uuidv4(), userId, notificationType, emailEnabled: true, inAppEnabled: true, createdAt: now, updatedAt: now })
          .onConflictDoNothing();
      }
    });
    const newPrefs = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));
    return {
      preferences: newPrefs.map((p) => ({
        type: p.notificationType,
        label: NOTIFICATION_TYPE_LABELS[p.notificationType] ?? p.notificationType,
        emailEnabled: p.emailEnabled,
        inAppEnabled: p.inAppEnabled,
      })),
    };
  }

  return {
    preferences: prefs.map((p) => ({
      type: p.notificationType,
      label: NOTIFICATION_TYPE_LABELS[p.notificationType] ?? p.notificationType,
      emailEnabled: p.emailEnabled,
      inAppEnabled: p.inAppEnabled,
    })),
  };
}

export async function updatePreferences(
  userId: string,
  updates: Array<{ type: string; emailEnabled: boolean; inAppEnabled: boolean }>,
) {
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    for (const update of updates) {
      await tx.update(notificationPreferences)
        .set({
          emailEnabled: update.emailEnabled,
          inAppEnabled: update.inAppEnabled,
          updatedAt: now,
        })
        .where(
          and(
            eq(notificationPreferences.userId, userId),
            eq(notificationPreferences.notificationType, update.type),
          ),
        );
    }
  });

  return getPreferences(userId);
}
