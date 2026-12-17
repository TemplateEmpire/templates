/**
 * DSAR (Data Subject Access Request) compliance scaffold.
 *
 * `collectUserData(userId)` returns every row across every table that holds
 * personal data for the given user. The output is JSON-serialisable and shaped
 * for direct ZIP packaging by the `/api/account/export` route handler.
 *
 * Velora adds store orders, carts, wishlist rows, and product reviews on top
 * of the shared auth/profile/integration export.
 */

import { eq, inArray, or } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  users,
  sessions,
  oauthAccounts,
  emailVerifications,
  passwordResets,
  magicLinks,
  auditLog,
  apiKeys,
  webhooks,
  webhookEvents,
  webhookDeliveries,
  notifications,
  notificationPreferences,
  uploads,
  activities,
  analyticsEvents,
  storeCarts,
  storeCartItems,
  storeWishlistItems,
  storeOrders,
  storeOrderItems,
  storeOrderEvents,
  storeReviews,
} from '@/lib/db/schema';

type JsonRows = Array<Record<string, unknown>>;

export interface UserDataExport {
  /** ISO timestamp the export was generated. */
  exportedAt: string;
  /** Schema version - bumped when the export shape changes so re-imports can adapt. */
  schemaVersion: 1;
  /** Source template identifier for migration/support workflows. */
  source: string;
  /** Per-table arrays of plain JSON rows. Empty arrays are kept for stable shape. */
  tables: {
    users: JsonRows;
    sessions: JsonRows;
    oauthAccounts: JsonRows;
    emailVerifications: JsonRows;
    passwordResets: JsonRows;
    magicLinks: JsonRows;
    auditLog: JsonRows;
    apiKeys: JsonRows;
    webhooks: JsonRows;
    webhookEvents: JsonRows;
    webhookDeliveries: JsonRows;
    notifications: JsonRows;
    notificationPreferences: JsonRows;
    uploads: JsonRows;
    activities: JsonRows;
    analyticsEvents: JsonRows;
    storeCarts: JsonRows;
    storeCartItems: JsonRows;
    storeWishlistItems: JsonRows;
    storeOrders: JsonRows;
    storeOrderItems: JsonRows;
    storeOrderEvents: JsonRows;
    storeReviews: JsonRows;
  };
}

export async function collectUserData(userId: string): Promise<UserDataExport> {
  const [
    userRows,
    sessionRows,
    oauthRows,
    emailVerificationRows,
    passwordResetRows,
    magicLinkRows,
    auditRows,
    apiKeyRows,
    webhookRows,
    notificationRows,
    notificationPrefRows,
    uploadRows,
    activityRows,
    analyticsRows,
    cartRows,
    wishlistRows,
    reviewRows,
  ] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)),
    db.select().from(sessions).where(eq(sessions.userId, userId)),
    db.select().from(oauthAccounts).where(eq(oauthAccounts.userId, userId)),
    db.select().from(emailVerifications).where(eq(emailVerifications.userId, userId)),
    db.select().from(passwordResets).where(eq(passwordResets.userId, userId)),
    db.select().from(magicLinks).where(eq(magicLinks.userId, userId)),
    db.select().from(auditLog).where(eq(auditLog.userId, userId)),
    db.select().from(apiKeys).where(eq(apiKeys.userId, userId)),
    db.select().from(webhooks).where(eq(webhooks.userId, userId)),
    db.select().from(notifications).where(eq(notifications.userId, userId)),
    db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)),
    db.select().from(uploads).where(eq(uploads.userId, userId)),
    db.select().from(activities).where(eq(activities.userId, userId)),
    db.select().from(analyticsEvents).where(eq(analyticsEvents.userId, userId)),
    db.select().from(storeCarts).where(eq(storeCarts.userId, userId)),
    db.select().from(storeWishlistItems).where(eq(storeWishlistItems.userId, userId)),
    db.select().from(storeReviews).where(eq(storeReviews.userId, userId)),
  ]);

  const webhookIds = (webhookRows as Array<{ id: string }>).map((webhook) => webhook.id);
  const [webhookEventRows, webhookDeliveryRows] = webhookIds.length === 0
    ? [[] as JsonRows, [] as JsonRows]
    : await Promise.all([
        db.select().from(webhookEvents).where(inArray(webhookEvents.webhookId, webhookIds)),
        db.select().from(webhookDeliveries).where(inArray(webhookDeliveries.webhookId, webhookIds)),
      ]);

  const cartIds = (cartRows as Array<{ id: string }>).map((cart) => cart.id);
  const cartItemRows = cartIds.length === 0
    ? [] as JsonRows
    : await db.select().from(storeCartItems).where(inArray(storeCartItems.cartId, cartIds));

  const userEmail = (userRows[0] as { email?: string } | undefined)?.email;
  const orderRows = userEmail
    ? await db
        .select()
        .from(storeOrders)
        .where(or(eq(storeOrders.userId, userId), eq(storeOrders.customerEmail, userEmail)))
    : await db.select().from(storeOrders).where(eq(storeOrders.userId, userId));

  const orderIds = (orderRows as Array<{ id: string }>).map((order) => order.id);
  const [orderItemRows, orderEventRows] = orderIds.length === 0
    ? [[] as JsonRows, [] as JsonRows]
    : await Promise.all([
        db.select().from(storeOrderItems).where(inArray(storeOrderItems.orderId, orderIds)),
        db.select().from(storeOrderEvents).where(inArray(storeOrderEvents.orderId, orderIds)),
      ]);

  const omitKeys = <T extends Record<string, unknown>>(
    rows: T[],
    keys: readonly string[],
  ): JsonRows => rows.map((row) =>
    Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key))),
  );

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    source: 'velora',
    tables: {
      users: omitKeys(userRows as unknown as JsonRows, ['passwordHash']),
      sessions: omitKeys(sessionRows as unknown as JsonRows, ['tokenHash']),
      oauthAccounts: oauthRows,
      emailVerifications: omitKeys(emailVerificationRows as unknown as JsonRows, ['tokenHash']),
      passwordResets: omitKeys(passwordResetRows as unknown as JsonRows, ['tokenHash']),
      magicLinks: omitKeys(magicLinkRows as unknown as JsonRows, ['tokenHash']),
      auditLog: auditRows,
      apiKeys: omitKeys(apiKeyRows as unknown as JsonRows, ['keyHash']),
      webhooks: webhookRows,
      webhookEvents: webhookEventRows,
      webhookDeliveries: webhookDeliveryRows,
      notifications: notificationRows,
      notificationPreferences: notificationPrefRows,
      uploads: uploadRows,
      activities: activityRows,
      analyticsEvents: analyticsRows,
      storeCarts: cartRows,
      storeCartItems: cartItemRows,
      storeWishlistItems: wishlistRows,
      storeOrders: orderRows,
      storeOrderItems: orderItemRows,
      storeOrderEvents: orderEventRows,
      storeReviews: reviewRows,
    },
  };
}
