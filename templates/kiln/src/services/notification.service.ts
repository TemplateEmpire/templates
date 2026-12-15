import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import { notifications, notificationPreferences } from '@/lib/db/schema';
import { eq, and, sql, count, isNull } from 'drizzle-orm';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import type { UserWebhookDispatch } from './user-webhook-delivery.service';

const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  billing: 'Billing & Payments',
  security: 'Security Alerts',
  system: 'System Notifications',
  product: 'Product Updates',
  marketing: 'Marketing',
};
const DEFAULT_NOTIFICATION_TYPES = Object.keys(NOTIFICATION_TYPE_LABELS);

function parseNotificationCursor(cursor: string): { createdAt: string; id: string } {
  const separatorIdx = cursor.indexOf('|');
  if (separatorIdx <= 0 || separatorIdx === cursor.length - 1) {
    throw new AppError('VALIDATION_ERROR', 'Invalid notification cursor', 400);
  }

  const createdAt = cursor.slice(0, separatorIdx);
  const id = cursor.slice(separatorIdx + 1);
  if (Number.isNaN(Date.parse(createdAt)) || id.length === 0) {
    throw new AppError('VALIDATION_ERROR', 'Invalid notification cursor', 400);
  }

  return { createdAt, id };
}

export async function createNotification(
  userId: string,
  type: string,
  title: string,
  body?: string,
  actionUrl?: string,
): Promise<{
  id: string;
  type: string;
  title: string;
  body: string | null;
  actionUrl: string | null;
  createdAt: string;
}> {
  const id = uuidv4();
  const now = new Date().toISOString();

  await db.insert(notifications)
    .values({ id, userId, type, title, body: body ?? null, actionUrl: actionUrl ?? null, createdAt: now });

  return { id, type, title, body: body ?? null, actionUrl: actionUrl ?? null, createdAt: now };
}

async function inAppNotificationsEnabled(userId: string, type: string): Promise<boolean> {
  const [preference] = await db
    .select({ inAppEnabled: notificationPreferences.inAppEnabled })
    .from(notificationPreferences)
    .where(and(
      eq(notificationPreferences.userId, userId),
      eq(notificationPreferences.notificationType, type),
    ))
    .limit(1);

  return preference?.inAppEnabled !== false;
}

function billingNotificationFor(dispatch: UserWebhookDispatch) {
  switch (dispatch.eventType) {
    case 'invoice.paid':
      return {
        title: 'Invoice paid',
        body: 'Your latest invoice was paid successfully.',
      };
    case 'subscription.created':
      return {
        title: 'Subscription active',
        body: 'Your subscription is active and ready to use.',
      };
    case 'subscription.updated':
      return {
        title: 'Subscription updated',
        body: 'Your subscription details have changed.',
      };
    case 'subscription.cancelled':
      return {
        title: 'Subscription cancelled',
        body: 'Your subscription cancellation has been recorded.',
      };
    default:
      return null;
  }
}

export async function createBillingEventNotifications(dispatches: UserWebhookDispatch[]): Promise<void> {
  await Promise.all(dispatches.map(async (dispatch) => {
    const notification = billingNotificationFor(dispatch);
    if (!notification) return;

    try {
      if (!(await inAppNotificationsEnabled(dispatch.userId, 'billing'))) return;
      await createNotification(
        dispatch.userId,
        'billing',
        notification.title,
        notification.body,
        '/billing',
      );
    } catch (err) {
      logger.warn({ err, eventType: dispatch.eventType }, 'Billing notification creation failed');
    }
  }));
}

export async function listNotifications(
  userId: string,
  unread: boolean,
  limit: number,
  cursor?: string,
): Promise<{
  items: {
    id: string;
    type: string;
    title: string;
    body: string | null;
    actionUrl: string | null;
    readAt: string | null;
    createdAt: string;
  }[];
  unreadCount: number;
  meta: { hasMore: boolean; nextCursor: string | undefined };
}> {
  const conditions = [eq(notifications.userId, userId)];

  if (unread) {
    conditions.push(isNull(notifications.readAt));
  }
  if (cursor) {
    const parsedCursor = parseNotificationCursor(cursor);
    conditions.push(
      sql`(${notifications.createdAt} < ${parsedCursor.createdAt} OR (${notifications.createdAt} = ${parsedCursor.createdAt} AND ${notifications.id} < ${parsedCursor.id}))`,
    );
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

export async function getPreferences(userId: string): Promise<{
  preferences: {
    type: string;
    label: string;
    emailEnabled: boolean;
    inAppEnabled: boolean;
  }[];
}> {
  const prefs = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId));

  // Ensure default rows exist for all notification types, including older
  // accounts created before a new preference channel was added.
  const existingTypes = new Set(prefs.map((p) => p.notificationType));
  const missingDefaultTypes = DEFAULT_NOTIFICATION_TYPES.filter((type) => !existingTypes.has(type));

  let rows = prefs;
  if (missingDefaultTypes.length > 0) {
    const now = new Date().toISOString();
    await db.transaction(async (tx) => {
      for (const notificationType of missingDefaultTypes) {
        await tx.insert(notificationPreferences)
          .values({ id: uuidv4(), userId, notificationType, emailEnabled: true, inAppEnabled: true, createdAt: now, updatedAt: now })
          .onConflictDoNothing();
      }
    });
    rows = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));
  }

  const rowsByType = new Map(rows.map((p) => [p.notificationType, p]));
  const orderedRows = [
    ...DEFAULT_NOTIFICATION_TYPES
      .map((type) => rowsByType.get(type))
      .filter((p): p is typeof rows[number] => p !== undefined),
    ...rows.filter((p) => !NOTIFICATION_TYPE_LABELS[p.notificationType]),
  ];

  return {
    preferences: orderedRows.map((p) => ({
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
): Promise<{
  preferences: {
    type: string;
    label: string;
    emailEnabled: boolean;
    inAppEnabled: boolean;
  }[];
}> {
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    for (const update of updates) {
      await tx.insert(notificationPreferences)
        .values({
          id: uuidv4(),
          userId,
          notificationType: update.type,
          emailEnabled: update.emailEnabled,
          inAppEnabled: update.inAppEnabled,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [notificationPreferences.userId, notificationPreferences.notificationType],
          set: {
            emailEnabled: update.emailEnabled,
            inAppEnabled: update.inAppEnabled,
            updatedAt: now,
          },
        });
    }
  });

  return getPreferences(userId);
}
