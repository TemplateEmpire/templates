/**
 * DSAR (Data Subject Access Request) — compliance scaffold #14.
 *
 * `collectUserData(userId)` returns every row across every table that holds
 * personal data for the given user. The output is JSON-serialisable and
 * shaped for direct ZIP packaging by the `/api/account/export` route handler.
 *
 * **This is the single function you extend.** When they add a domain table
 * (e.g. `products_custom`, `orders_custom`, `payouts_custom`), they add a new entry here so
 * the export stays complete. The compliance review fails if a table containing
 * `user_id` is not included.
 *
 * Family-specific templates (SaaS Starter-Marketplace) override this file to add their own
 * tables. The base implementation here covers shared base only — auth, sessions,
 * OAuth links, email/password tokens, audit log, marketplace seller/order
 * records, API keys, webhooks, notifications, and analytics events.
 */

import { eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  users,
  sessions,
  oauthAccounts,
  emailVerifications,
  passwordResets,
  magicLinks,
  auditLog,
  connectAccounts,
  marketplaceSellers,
  marketplaceOrders,
  marketplaceReviews,
  marketplaceCommissions,
  apiKeys,
  webhooks,
  webhookEvents,
  webhookDeliveries,
  notifications,
  notificationPreferences,
  uploads,
  activities,
  analyticsEvents,
} from '@/lib/db/schema';

export interface UserDataExport {
  /** ISO timestamp the export was generated. */
  exportedAt: string;
  /** Schema version — bumped when the export shape changes so re-imports can adapt. */
  schemaVersion: 1;
  /** Source: which template this export came from (helps developers tell exports apart if they migrate). */
  source: string;
  /** Per-table arrays of plain JSON rows. Empty arrays are kept (NOT omitted) so consumers can rely on the shape. */
  tables: {
    users: Array<Record<string, unknown>>;
    sessions: Array<Record<string, unknown>>;
    oauthAccounts: Array<Record<string, unknown>>;
    emailVerifications: Array<Record<string, unknown>>;
    passwordResets: Array<Record<string, unknown>>;
    magicLinks: Array<Record<string, unknown>>;
    auditLog: Array<Record<string, unknown>>;
    connectAccounts: Array<Record<string, unknown>>;
    marketplaceSellers: Array<Record<string, unknown>>;
    marketplaceOrders: Array<Record<string, unknown>>;
    marketplaceReviews: Array<Record<string, unknown>>;
    marketplaceCommissions: Array<Record<string, unknown>>;
    apiKeys: Array<Record<string, unknown>>;
    webhooks: Array<Record<string, unknown>>;
    webhookEvents: Array<Record<string, unknown>>;
    webhookDeliveries: Array<Record<string, unknown>>;
    notifications: Array<Record<string, unknown>>;
    notificationPreferences: Array<Record<string, unknown>>;
    uploads: Array<Record<string, unknown>>;
    activities: Array<Record<string, unknown>>;
    analyticsEvents: Array<Record<string, unknown>>;
  };
}

/**
 * Collects every row holding personal data for the given user, across every
 * table the base ships with. Sensitive secret material (password hashes,
 * session token hashes, raw API keys) is omitted from the export — DSAR
 * grants the user the right to a copy of their personal data, NOT to the
 * server-side authentication material protecting their account. Stripe IDs
 * are included so the user can also exercise Stripe-side rights.
 */
export async function collectUserData(userId: string): Promise<UserDataExport> {
  const [
    userRows,
    sessionRows,
    oauthRows,
    emailVerificationRows,
    passwordResetRows,
    magicLinkRows,
    auditRows,
    connectAccountRows,
    sellerRows,
    orderRows,
    reviewRows,
    apiKeyRows,
    webhookRows,
    notificationRows,
    notificationPrefRows,
    uploadRows,
    activityRows,
    analyticsRows,
  ] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)),
    db.select().from(sessions).where(eq(sessions.userId, userId)),
    db.select().from(oauthAccounts).where(eq(oauthAccounts.userId, userId)),
    db.select().from(emailVerifications).where(eq(emailVerifications.userId, userId)),
    db.select().from(passwordResets).where(eq(passwordResets.userId, userId)),
    db.select().from(magicLinks).where(eq(magicLinks.userId, userId)),
    db.select().from(auditLog).where(eq(auditLog.userId, userId)),
    db.select().from(connectAccounts).where(eq(connectAccounts.userId, userId)),
    db.select().from(marketplaceSellers).where(eq(marketplaceSellers.userId, userId)),
    db.select().from(marketplaceOrders).where(eq(marketplaceOrders.buyerUserId, userId)),
    db.select().from(marketplaceReviews).where(eq(marketplaceReviews.userId, userId)),
    db.select().from(apiKeys).where(eq(apiKeys.userId, userId)),
    db.select().from(webhooks).where(eq(webhooks.userId, userId)),
    db.select().from(notifications).where(eq(notifications.userId, userId)),
    db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)),
    db.select().from(uploads).where(eq(uploads.userId, userId)),
    db.select().from(activities).where(eq(activities.userId, userId)),
    db.select().from(analyticsEvents).where(eq(analyticsEvents.userId, userId)),
  ]);

  // Webhook child rows are user-owned via the webhooks.userId FK chain.
  // Two-step query: get the webhook ids the user owns, then fetch every
  // event/delivery row scoped to those ids. Empty webhook set short-circuits.
  const webhookIds = (webhookRows as Array<{ id: string }>).map((w) => w.id);
  const [webhookEventRows, webhookDeliveryRows] = webhookIds.length === 0
    ? [[] as Array<Record<string, unknown>>, [] as Array<Record<string, unknown>>]
    : await Promise.all([
        db.select().from(webhookEvents).where(inArray(webhookEvents.webhookId, webhookIds)),
        db.select().from(webhookDeliveries).where(inArray(webhookDeliveries.webhookId, webhookIds)),
      ]);

  const sellerIds = (sellerRows as Array<{ id: string }>).map((seller) => seller.id);
  const commissionRows = sellerIds.length === 0
    ? [] as Array<Record<string, unknown>>
    : await db
        .select()
        .from(marketplaceCommissions)
        .where(inArray(marketplaceCommissions.sellerId, sellerIds));

  // Strip secrets from rows before export. The user has the right to know what
  // we hold, NOT to receive material that can be replayed against their account.
  const omitKeys = <T extends Record<string, unknown>>(rows: T[], keys: readonly string[]): Array<Record<string, unknown>> =>
    rows.map((row) => Object.fromEntries(Object.entries(row).filter(([k]) => !keys.includes(k))));

  const safeUsers = omitKeys(userRows as unknown as Array<Record<string, unknown>>, ['passwordHash']);
  const safeSessions = omitKeys(sessionRows as unknown as Array<Record<string, unknown>>, ['tokenHash']);
  const safeEmailVerifications = omitKeys(emailVerificationRows as unknown as Array<Record<string, unknown>>, ['tokenHash']);
  const safePasswordResets = omitKeys(passwordResetRows as unknown as Array<Record<string, unknown>>, ['tokenHash']);
  const safeMagicLinks = omitKeys(magicLinkRows as unknown as Array<Record<string, unknown>>, ['tokenHash']);
  const safeApiKeys = omitKeys(apiKeyRows as unknown as Array<Record<string, unknown>>, ['keyHash']);

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    source: 'stallwold',
    tables: {
      users: safeUsers,
      sessions: safeSessions,
      oauthAccounts: oauthRows,
      emailVerifications: safeEmailVerifications,
      passwordResets: safePasswordResets,
      magicLinks: safeMagicLinks,
      auditLog: auditRows,
      connectAccounts: connectAccountRows,
      marketplaceSellers: sellerRows,
      marketplaceOrders: orderRows,
      marketplaceReviews: reviewRows,
      marketplaceCommissions: commissionRows,
      apiKeys: safeApiKeys,
      webhooks: webhookRows,
      webhookEvents: webhookEventRows,
      webhookDeliveries: webhookDeliveryRows,
      notifications: notificationRows,
      notificationPreferences: notificationPrefRows,
      uploads: uploadRows,
      activities: activityRows,
      analyticsEvents: analyticsRows,
    },
  };
}
