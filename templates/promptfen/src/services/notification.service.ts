import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import { notifications, notificationPreferences } from '@/lib/db/schema';
import { eq, and, sql, count, isNull } from 'drizzle-orm';

const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  billing: 'Billing & Payments',
  security: 'Security Alerts',
  system: 'System Notifications',
  product: 'Product Updates',
  marketing: 'Marketing',
  ai_usage: 'AI Usage',
};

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

  return { id, type, title, body: body ?? null, actionUrl: actionUrl ?? null, createdAt: now };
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

  // Ensure default rows exist for all notification types
  if (prefs.length === 0) {
    const now = new Date().toISOString();
    const defaultTypes = Object.keys(NOTIFICATION_TYPE_LABELS);
    await db.transaction(async (tx) => {
      for (const notificationType of defaultTypes) {
        await tx.insert(notificationPreferences)
          .values({ id: uuidv4(), userId, notificationType, emailEnabled: true, inAppEnabled: true, createdAt: now, updatedAt: now })
          .onConflictDoNothing();
      }
    });
    // Re-query after inserting defaults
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
