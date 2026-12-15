/**
 * DSAR (Data Subject Access Request) - compliance scaffold #14.
 *
 * `collectUserData(userId)` returns every row across Admin Dashboard tables that holds
 * personal data for the given user. Developers extend this function when they add
 * domain tables with user-owned data.
 */

import { eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  users,
  sessions,
  passwordResets,
  invitationTokens,
  auditLog,
  apiKeys,
  webhooks,
  webhookEvents,
  webhookDeliveries,
  notifications,
  notificationPreferences,
  analyticsEvents,
} from '@/lib/db/schema';

export interface UserDataExport {
  exportedAt: string;
  schemaVersion: 1;
  source: string;
  tables: {
    users: Array<Record<string, unknown>>;
    sessions: Array<Record<string, unknown>>;
    passwordResets: Array<Record<string, unknown>>;
    invitationTokens: Array<Record<string, unknown>>;
    auditLog: Array<Record<string, unknown>>;
    apiKeys: Array<Record<string, unknown>>;
    webhooks: Array<Record<string, unknown>>;
    webhookEvents: Array<Record<string, unknown>>;
    webhookDeliveries: Array<Record<string, unknown>>;
    notifications: Array<Record<string, unknown>>;
    notificationPreferences: Array<Record<string, unknown>>;
    analyticsEvents: Array<Record<string, unknown>>;
  };
}

export async function collectUserData(userId: string): Promise<UserDataExport> {
  const [
    userRows,
    sessionRows,
    passwordResetRows,
    invitationTokenRows,
    auditRows,
    apiKeyRows,
    webhookRows,
    notificationRows,
    notificationPrefRows,
    analyticsRows,
  ] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)),
    db.select().from(sessions).where(eq(sessions.userId, userId)),
    db.select().from(passwordResets).where(eq(passwordResets.userId, userId)),
    db.select().from(invitationTokens).where(eq(invitationTokens.userId, userId)),
    db.select().from(auditLog).where(eq(auditLog.userId, userId)),
    db.select().from(apiKeys).where(eq(apiKeys.userId, userId)),
    db.select().from(webhooks).where(eq(webhooks.userId, userId)),
    db.select().from(notifications).where(eq(notifications.userId, userId)),
    db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId)),
    db.select().from(analyticsEvents).where(eq(analyticsEvents.userId, userId)),
  ]);

  const webhookIds = (webhookRows as Array<{ id: string }>).map((w) => w.id);
  const [webhookEventRows, webhookDeliveryRows] = webhookIds.length === 0
    ? [[] as Array<Record<string, unknown>>, [] as Array<Record<string, unknown>>]
    : await Promise.all([
        db.select().from(webhookEvents).where(inArray(webhookEvents.webhookId, webhookIds)),
        db.select().from(webhookDeliveries).where(inArray(webhookDeliveries.webhookId, webhookIds)),
      ]);

  const omitKeys = <T extends Record<string, unknown>>(rows: T[], keys: readonly string[]): Array<Record<string, unknown>> =>
    rows.map((row) => Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key))));

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    source: 'nexus',
    tables: {
      users: omitKeys(userRows as unknown as Array<Record<string, unknown>>, ['passwordHash']),
      sessions: omitKeys(sessionRows as unknown as Array<Record<string, unknown>>, ['tokenHash']),
      passwordResets: omitKeys(passwordResetRows as unknown as Array<Record<string, unknown>>, ['tokenHash']),
      invitationTokens: omitKeys(invitationTokenRows as unknown as Array<Record<string, unknown>>, ['tokenHash']),
      auditLog: auditRows,
      apiKeys: omitKeys(apiKeyRows as unknown as Array<Record<string, unknown>>, ['keyHash']),
      webhooks: webhookRows,
      webhookEvents: webhookEventRows,
      webhookDeliveries: webhookDeliveryRows,
      notifications: notificationRows,
      notificationPreferences: notificationPrefRows,
      analyticsEvents: analyticsRows,
    },
  };
}
