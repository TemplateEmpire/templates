/**
 * DSAR (Data Subject Access Request) compliance scaffold.
 *
 * `collectUserData(userId)` returns every row across every table that holds
 * personal data for the given user. The output is JSON-serialisable and
 * shaped for direct ZIP packaging by the `/api/account/export` route handler.
 *
 * Dealfen extends the base export with CRM-domain data: companies,
 * contacts, pipelines, stages, deals, activities, tasks, templates, and email
 * events owned by the user.
 */

import { eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  activities,
  analyticsEvents,
  apiKeys,
  auditLog,
  crmActivities,
  crmCompanies,
  crmContacts,
  crmDeals,
  crmEmailEvents,
  crmEmailTemplates,
  crmPipelineStages,
  crmPipelines,
  crmTasks,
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
  exportedAt: string;
  schemaVersion: 1;
  source: string;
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
    crmCompanies: JsonRow[];
    crmContacts: JsonRow[];
    crmPipelines: JsonRow[];
    crmPipelineStages: JsonRow[];
    crmDeals: JsonRow[];
    crmActivities: JsonRow[];
    crmTasks: JsonRow[];
    crmEmailTemplates: JsonRow[];
    crmEmailEvents: JsonRow[];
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

async function collectCrmRows(userId: string) {
  const [
    companyRows,
    contactRows,
    pipelineRows,
    dealRows,
    crmActivityRows,
    taskRows,
    emailTemplateRows,
    emailEventRows,
  ] = await Promise.all([
    db.select().from(crmCompanies).where(eq(crmCompanies.userId, userId)),
    db.select().from(crmContacts).where(eq(crmContacts.userId, userId)),
    db.select().from(crmPipelines).where(eq(crmPipelines.userId, userId)),
    db.select().from(crmDeals).where(eq(crmDeals.userId, userId)),
    db.select().from(crmActivities).where(eq(crmActivities.userId, userId)),
    db.select().from(crmTasks).where(eq(crmTasks.userId, userId)),
    db.select().from(crmEmailTemplates).where(eq(crmEmailTemplates.userId, userId)),
    db.select().from(crmEmailEvents).where(eq(crmEmailEvents.userId, userId)),
  ]);

  const pipelineIds = pipelineRows.map((pipeline) => pipeline.id);
  const stageRows = pipelineIds.length === 0
    ? []
    : await db.select().from(crmPipelineStages).where(inArray(crmPipelineStages.pipelineId, pipelineIds));

  return {
    crmCompanies: companyRows,
    crmContacts: contactRows,
    crmPipelines: pipelineRows,
    crmPipelineStages: stageRows,
    crmDeals: dealRows,
    crmActivities: crmActivityRows,
    crmTasks: taskRows,
    crmEmailTemplates: emailTemplateRows,
    crmEmailEvents: emailEventRows,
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
    crmRows,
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
    collectCrmRows(userId),
  ]);

  const [webhookEventRows, webhookDeliveryRows] = await collectWebhookChildRows(webhookRows);

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    source: 'dealfen',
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
      ...crmRows,
    },
  };
}
