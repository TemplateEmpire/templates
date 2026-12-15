/**
 * DSAR (Data Subject Access Request) — compliance scaffold #14.
 *
 * `collectUserData(userId)` returns every row across every table that holds
 * personal data for the given user. The output is JSON-serialisable and
 * shaped for direct ZIP packaging by the `/api/account/export` route handler.
 *
 * **This is the single function developers extend.** When they add a domain table
 * (e.g. `posts`, `bookings`, `cms_assets_custom`), they add a new entry here so
 * the export stays complete. The compliance review fails if a table containing
 * `user_id` is not included.
 *
 * Family-specific templates add their own tables. This CMS implementation covers
 * auth, sessions, OAuth links, email/password tokens, audit log, API keys,
 * webhooks, notifications, uploads, activities, analytics events, and CMS
 * content rows.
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
  apiKeys,
  webhooks,
  webhookEvents,
  webhookDeliveries,
  notifications,
  notificationPreferences,
  uploads,
  activities,
  analyticsEvents,
  cmsCategories,
  cmsTags,
  cmsPosts,
  cmsPostTags,
  cmsPostRevisions,
  cmsComments,
  cmsMediaItems,
  cmsPostViews,
} from '@/lib/db/schema';

export interface UserDataExport {
  /** ISO timestamp the export was generated. */
  exportedAt: string;
  /** Schema version — bumped when the export shape changes so re-imports can adapt. */
  schemaVersion: 2;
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
    apiKeys: Array<Record<string, unknown>>;
    webhooks: Array<Record<string, unknown>>;
    webhookEvents: Array<Record<string, unknown>>;
    webhookDeliveries: Array<Record<string, unknown>>;
    notifications: Array<Record<string, unknown>>;
    notificationPreferences: Array<Record<string, unknown>>;
    uploads: Array<Record<string, unknown>>;
    activities: Array<Record<string, unknown>>;
    analyticsEvents: Array<Record<string, unknown>>;
    cmsCategories: Array<Record<string, unknown>>;
    cmsTags: Array<Record<string, unknown>>;
    cmsPosts: Array<Record<string, unknown>>;
    cmsPostTags: Array<Record<string, unknown>>;
    cmsPostRevisions: Array<Record<string, unknown>>;
    cmsComments: Array<Record<string, unknown>>;
    cmsMediaItems: Array<Record<string, unknown>>;
    cmsPostViews: Array<Record<string, unknown>>;
  };
}

/**
 * Collects every row holding personal data for the given user, across every
 * table the base ships with. Sensitive secret material (password hashes,
 * session token hashes, raw API keys) is omitted from the export — DSAR
 * grants the user the right to a copy of their personal data, NOT to the
 * server-side authentication material protecting their account.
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

  const cmsPostRows = await db.select().from(cmsPosts).where(eq(cmsPosts.authorId, userId));
  const cmsPostIds = uniqueIds(cmsPostRows as Array<{ id: string }>);
  const cmsCategoryIds = uniqueNullableIds(cmsPostRows as Array<{ categoryId: string | null }>, 'categoryId');

  const [
    cmsCategoryRows,
    cmsPostTagRows,
    cmsRevisionRows,
    cmsCommentRows,
    cmsMediaRows,
    cmsViewRows,
  ] = await Promise.all([
    cmsCategoryIds.length === 0
      ? [] as Array<Record<string, unknown>>
      : db.select().from(cmsCategories).where(inArray(cmsCategories.id, cmsCategoryIds)),
    cmsPostIds.length === 0
      ? [] as Array<Record<string, unknown>>
      : db.select().from(cmsPostTags).where(inArray(cmsPostTags.postId, cmsPostIds)),
    cmsPostIds.length === 0
      ? db.select().from(cmsPostRevisions).where(eq(cmsPostRevisions.editorId, userId))
      : db
          .select()
          .from(cmsPostRevisions)
          .where(inArray(cmsPostRevisions.postId, cmsPostIds)),
    db.select().from(cmsComments).where(eq(cmsComments.userId, userId)),
    db.select().from(cmsMediaItems).where(eq(cmsMediaItems.userId, userId)),
    cmsPostIds.length === 0
      ? [] as Array<Record<string, unknown>>
      : db.select().from(cmsPostViews).where(inArray(cmsPostViews.postId, cmsPostIds)),
  ]);

  const cmsTagIds = uniqueIds(cmsPostTagRows as Array<{ tagId: string }>, 'tagId');
  const cmsTagRows = cmsTagIds.length === 0
    ? [] as Array<Record<string, unknown>>
    : await db.select().from(cmsTags).where(inArray(cmsTags.id, cmsTagIds));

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
    schemaVersion: 2,
    source: 'inkwell',
    tables: {
      users: safeUsers,
      sessions: safeSessions,
      oauthAccounts: oauthRows,
      emailVerifications: safeEmailVerifications,
      passwordResets: safePasswordResets,
      magicLinks: safeMagicLinks,
      auditLog: auditRows,
      apiKeys: safeApiKeys,
      webhooks: webhookRows,
      webhookEvents: webhookEventRows,
      webhookDeliveries: webhookDeliveryRows,
      notifications: notificationRows,
      notificationPreferences: notificationPrefRows,
      uploads: uploadRows,
      activities: activityRows,
      analyticsEvents: analyticsRows,
      cmsCategories: cmsCategoryRows,
      cmsTags: cmsTagRows,
      cmsPosts: cmsPostRows,
      cmsPostTags: cmsPostTagRows,
      cmsPostRevisions: cmsRevisionRows,
      cmsComments: cmsCommentRows,
      cmsMediaItems: cmsMediaRows,
      cmsPostViews: cmsViewRows,
    },
  };
}

function uniqueIds(rows: Array<Record<string, unknown>>, key = 'id'): string[] {
  return Array.from(
    new Set(
      rows
        .map((row) => row[key])
        .filter((value): value is string => typeof value === 'string' && value.length > 0),
    ),
  );
}

function uniqueNullableIds(rows: Array<Record<string, unknown>>, key: string): string[] {
  return Array.from(
    new Set(
      rows
        .map((row) => row[key])
        .filter((value): value is string => typeof value === 'string' && value.length > 0),
    ),
  );
}
