/**
 * DSAR (Data Subject Access Request) compliance scaffold.
 *
 * `collectUserData(userId)` returns every row across every table that holds
 * personal data for the given user. The output is JSON-serialisable and
 * shaped for direct ZIP packaging by the `/api/account/export` route handler.
 *
 * Promptfen extends the base export with AI-domain data: conversations,
 * messages, user prompt templates, and usage events.
 */

import { eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  activities,
  aiConversations,
  aiMessages,
  aiPromptTemplates,
  aiUsageEvents,
  analyticsEvents,
  apiKeys,
  auditLog,
  emailVerifications,
  magicLinks,
  notificationPreferences,
  notifications,
  oauthAccounts,
  passwordResets,
  sessions,
  uploads,
  users,
  webhookDeliveries,
  webhookEvents,
  webhooks,
} from '@/lib/db/schema';

type JsonRow = Record<string, unknown>;

export interface UserDataExport {
  /** ISO timestamp the export was generated. */
  exportedAt: string;
  /** Schema version - bumped when the export shape changes so re-imports can adapt. */
  schemaVersion: 1;
  /** Source template identifier. */
  source: string;
  /** Per-table arrays of plain JSON rows. Empty arrays are kept so consumers can rely on the shape. */
  tables: {
    users: JsonRow[];
    sessions: JsonRow[];
    oauthAccounts: JsonRow[];
    emailVerifications: JsonRow[];
    passwordResets: JsonRow[];
    magicLinks: JsonRow[];
    auditLog: JsonRow[];
    apiKeys: JsonRow[];
    webhooks: JsonRow[];
    webhookEvents: JsonRow[];
    webhookDeliveries: JsonRow[];
    notifications: JsonRow[];
    notificationPreferences: JsonRow[];
    uploads: JsonRow[];
    activities: JsonRow[];
    analyticsEvents: JsonRow[];
    aiConversations: JsonRow[];
    aiMessages: JsonRow[];
    aiPromptTemplates: JsonRow[];
    aiUsageEvents: JsonRow[];
  };
}

function omitKeys<T extends JsonRow>(rows: T[], keys: readonly string[]): JsonRow[] {
  return rows.map((row) => Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key))));
}

async function collectWebhookChildRows(webhookRows: Array<{ id: string }>): Promise<[JsonRow[], JsonRow[]]> {
  const webhookIds = webhookRows.map((webhook) => webhook.id);
  if (webhookIds.length === 0) {
    return [[], []];
  }

  return Promise.all([
    db.select().from(webhookEvents).where(inArray(webhookEvents.webhookId, webhookIds)),
    db.select().from(webhookDeliveries).where(inArray(webhookDeliveries.webhookId, webhookIds)),
  ]);
}

/**
 * Collects every row holding personal data for the given user, across shared
 * base tables plus Promptfen AI-domain tables. Sensitive secret material is
 * omitted from the export.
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
    conversationRows,
    messageRows,
    promptTemplateRows,
    usageRows,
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
    db.select().from(aiConversations).where(eq(aiConversations.userId, userId)),
    db.select().from(aiMessages).where(eq(aiMessages.userId, userId)),
    db.select().from(aiPromptTemplates).where(eq(aiPromptTemplates.userId, userId)),
    db.select().from(aiUsageEvents).where(eq(aiUsageEvents.userId, userId)),
  ]);

  const [webhookEventRows, webhookDeliveryRows] = await collectWebhookChildRows(webhookRows);

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    source: 'promptfen',
    tables: {
      users: omitKeys(userRows as JsonRow[], ['passwordHash']),
      sessions: omitKeys(sessionRows as JsonRow[], ['tokenHash']),
      oauthAccounts: oauthRows,
      emailVerifications: omitKeys(emailVerificationRows as JsonRow[], ['tokenHash']),
      passwordResets: omitKeys(passwordResetRows as JsonRow[], ['tokenHash']),
      magicLinks: omitKeys(magicLinkRows as JsonRow[], ['tokenHash']),
      auditLog: auditRows,
      apiKeys: omitKeys(apiKeyRows as JsonRow[], ['keyHash']),
      webhooks: webhookRows,
      webhookEvents: webhookEventRows,
      webhookDeliveries: webhookDeliveryRows,
      notifications: notificationRows,
      notificationPreferences: notificationPrefRows,
      uploads: uploadRows,
      activities: activityRows,
      analyticsEvents: analyticsRows,
      aiConversations: conversationRows,
      aiMessages: messageRows,
      aiPromptTemplates: promptTemplateRows,
      aiUsageEvents: usageRows,
    },
  };
}
