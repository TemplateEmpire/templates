/**
 * DSAR (Data Subject Access Request).
 *
 * `collectUserData(userId)` returns every row across every table that holds
 * personal data for the given user. The output is JSON-serialisable and
 * shaped for direct ZIP packaging by the `/api/account/export` route handler.
 *
 * **This is the single function developers extend.** When they add a domain table
 * (e.g. `posts`, `bookings`, `invoices_custom`), they add a new entry here so
 * the export stays complete. The compliance review fails if a table containing
 * `user_id` is not included.
 *
 * Family-specific templates extend this file to add their own tables. The
 * base implementation here covers the shared account surface: auth, sessions,
 * OAuth links, email/password tokens, audit log, billing (subscriptions /
 * invoices), API keys, webhooks, notifications, and analytics events.
 */

import { eq, inArray, like, or, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { SITE_CONFIG } from '@/lib/site-config';
import { AppError } from '@/lib/errors';
import { userRateLimitKeyFragments } from '@/lib/rate-limit-keys';
import {
  users,
  sessions,
  oauthAccounts,
  emailVerifications,
  passwordResets,
  magicLinks,
  auditLog,
  subscriptions,
  invoices,
  apiKeys,
  webhooks,
  webhookEvents,
  webhookDeliveries,
  notifications,
  notificationPreferences,
  uploads,
  activities,
  analyticsEvents,
  rateLimits,
} from '@/lib/db/schema';

const DSAR_MAX_ROWS_PER_TABLE = 5_000;

export interface UserDataExport {
  /** ISO timestamp the export was generated. */
  exportedAt: string;
  /** Schema version — bumped when the export shape changes so re-imports can adapt. */
  schemaVersion: 1;
  /** Source product name (helps developers tell exports apart if they migrate). */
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
    subscriptions: Array<Record<string, unknown>>;
    invoices: Array<Record<string, unknown>>;
    apiKeys: Array<Record<string, unknown>>;
    webhooks: Array<Record<string, unknown>>;
    webhookEvents: Array<Record<string, unknown>>;
    webhookDeliveries: Array<Record<string, unknown>>;
    notifications: Array<Record<string, unknown>>;
    notificationPreferences: Array<Record<string, unknown>>;
    uploads: Array<Record<string, unknown>>;
    activities: Array<Record<string, unknown>>;
    analyticsEvents: Array<Record<string, unknown>>;
    rateLimits: Array<Record<string, unknown>>;
  };
}

function enforceTableLimit<T>(tableName: string, rows: T[]): T[] {
  if (rows.length <= DSAR_MAX_ROWS_PER_TABLE) {
    return rows;
  }

  throw new AppError(
    'DSAR_EXPORT_TOO_LARGE',
    `Data export for ${tableName} exceeds the inline export limit. Use signed-url or email delivery for large accounts.`,
    413,
  );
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
  const rateLimitKeyFilter = or(
    ...userRateLimitKeyFragments(userId).map((fragment) =>
      like(rateLimits.key, `%${fragment}%`),
    ),
  );

  const [
    userRows,
    sessionRows,
    oauthRows,
    emailVerificationRows,
    passwordResetRows,
    magicLinkRows,
    auditRows,
    subscriptionRows,
    invoiceRows,
    apiKeyRows,
    webhookRows,
    notificationRows,
    notificationPrefRows,
    uploadRows,
    activityRows,
    analyticsRows,
    rateLimitRows,
  ] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(sessions).where(eq(sessions.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(oauthAccounts).where(eq(oauthAccounts.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(emailVerifications).where(eq(emailVerifications.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(passwordResets).where(eq(passwordResets.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(magicLinks).where(eq(magicLinks.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db
      .select()
      .from(auditLog)
      .where(eq(auditLog.userId, userId))
      .orderBy(sql`${auditLog.createdAt} ASC, ${auditLog.id} ASC`)
      .limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(invoices).where(eq(invoices.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(apiKeys).where(eq(apiKeys.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(webhooks).where(eq(webhooks.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(notifications).where(eq(notifications.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(uploads).where(eq(uploads.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(activities).where(eq(activities.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db.select().from(analyticsEvents).where(eq(analyticsEvents.userId, userId)).limit(DSAR_MAX_ROWS_PER_TABLE + 1),
    db
      .select()
      .from(rateLimits)
      .where(rateLimitKeyFilter)
      .orderBy(sql`${rateLimits.updatedAt} ASC, ${rateLimits.key} ASC`)
      .limit(DSAR_MAX_ROWS_PER_TABLE + 1),
  ]);

  [
    ['users', userRows],
    ['sessions', sessionRows],
    ['oauthAccounts', oauthRows],
    ['emailVerifications', emailVerificationRows],
    ['passwordResets', passwordResetRows],
    ['magicLinks', magicLinkRows],
    ['auditLog', auditRows],
    ['subscriptions', subscriptionRows],
    ['invoices', invoiceRows],
    ['apiKeys', apiKeyRows],
    ['webhooks', webhookRows],
    ['notifications', notificationRows],
    ['notificationPreferences', notificationPrefRows],
    ['uploads', uploadRows],
    ['activities', activityRows],
    ['analyticsEvents', analyticsRows],
    ['rateLimits', rateLimitRows],
  ].forEach(([tableName, rows]) => enforceTableLimit(tableName as string, rows as unknown[]));

  // Webhook child rows are user-owned via the webhooks.userId FK chain.
  // Two-step query: get the webhook ids the user owns, then fetch every
  // event/delivery row scoped to those ids. Empty webhook set short-circuits.
  const webhookIds = (webhookRows as Array<{ id: string }>).map((w) => w.id);
  const [webhookEventRows, webhookDeliveryRows] = webhookIds.length === 0
    ? [[] as Array<Record<string, unknown>>, [] as Array<Record<string, unknown>>]
    : await Promise.all([
        db
          .select()
          .from(webhookEvents)
          .where(inArray(webhookEvents.webhookId, webhookIds))
          .limit(DSAR_MAX_ROWS_PER_TABLE + 1),
        db
          .select()
          .from(webhookDeliveries)
          .where(inArray(webhookDeliveries.webhookId, webhookIds))
          .limit(DSAR_MAX_ROWS_PER_TABLE + 1),
      ]);

  enforceTableLimit('webhookEvents', webhookEventRows);
  enforceTableLimit('webhookDeliveries', webhookDeliveryRows);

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
  const safeWebhooks = omitKeys(webhookRows as unknown as Array<Record<string, unknown>>, ['encryptedSecret']);

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    source: SITE_CONFIG.productName,
    tables: {
      users: safeUsers,
      sessions: safeSessions,
      oauthAccounts: oauthRows,
      emailVerifications: safeEmailVerifications,
      passwordResets: safePasswordResets,
      magicLinks: safeMagicLinks,
      auditLog: auditRows,
      subscriptions: subscriptionRows,
      invoices: invoiceRows,
      apiKeys: safeApiKeys,
      webhooks: safeWebhooks,
      webhookEvents: webhookEventRows,
      webhookDeliveries: webhookDeliveryRows,
      notifications: notificationRows,
      notificationPreferences: notificationPrefRows,
      uploads: uploadRows,
      activities: activityRows,
      analyticsEvents: analyticsRows,
      rateLimits: rateLimitRows,
    },
  };
}
