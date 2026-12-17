/**
 * DSAR (Data Subject Access Request) compliance scaffold.
 *
 * `collectUserData(userId)` returns every row across every table that holds
 * personal data for the given user. The output is JSON-serialisable and
 * shaped for direct ZIP packaging by the `/api/account/export` route handler.
 *
 * Boardwold extends the base export with project-management data:
 * boards, memberships, columns, labels, tasks, comments, checklists, and
 * attachments scoped through boards the user owns or belongs to.
 */

import { eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  activities,
  analyticsEvents,
  apiKeys,
  auditLog,
  emailVerifications,
  magicLinks,
  notificationPreferences,
  notifications,
  oauthAccounts,
  passwordResets,
  projectBoardColumns,
  projectBoardMembers,
  projectBoards,
  projectTaskAttachments,
  projectTaskChecklists,
  projectTaskComments,
  projectTaskLabelAssignments,
  projectTaskLabels,
  projectTasks,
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
    projectBoards: JsonRow[];
    projectBoardMembers: JsonRow[];
    projectBoardColumns: JsonRow[];
    projectTaskLabels: JsonRow[];
    projectTasks: JsonRow[];
    projectTaskLabelAssignments: JsonRow[];
    projectTaskChecklists: JsonRow[];
    projectTaskComments: JsonRow[];
    projectTaskAttachments: JsonRow[];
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

async function collectProjectRows(userId: string) {
  const [ownedBoardRows, memberRows] = await Promise.all([
    db.select().from(projectBoards).where(eq(projectBoards.ownerId, userId)),
    db.select().from(projectBoardMembers).where(eq(projectBoardMembers.userId, userId)),
  ]);

  const boardIds = Array.from(new Set([
    ...ownedBoardRows.map((board) => board.id),
    ...memberRows.map((member) => member.boardId),
  ]));

  if (boardIds.length === 0) {
    return {
      projectBoards: [],
      projectBoardMembers: memberRows,
      projectBoardColumns: [],
      projectTaskLabels: [],
      projectTasks: [],
      projectTaskLabelAssignments: [],
      projectTaskChecklists: [],
      projectTaskComments: [],
      projectTaskAttachments: [],
    };
  }

  const [boardRows, boardMemberRows, columnRows, labelRows, taskRows] = await Promise.all([
    db.select().from(projectBoards).where(inArray(projectBoards.id, boardIds)),
    db.select().from(projectBoardMembers).where(inArray(projectBoardMembers.boardId, boardIds)),
    db.select().from(projectBoardColumns).where(inArray(projectBoardColumns.boardId, boardIds)),
    db.select().from(projectTaskLabels).where(inArray(projectTaskLabels.boardId, boardIds)),
    db.select().from(projectTasks).where(inArray(projectTasks.boardId, boardIds)),
  ]);

  const taskIds = taskRows.map((task) => task.id);
  const [assignmentRows, checklistRows, commentRows, attachmentRows] = taskIds.length === 0
    ? [[], [], [], []]
    : await Promise.all([
        db.select().from(projectTaskLabelAssignments).where(inArray(projectTaskLabelAssignments.taskId, taskIds)),
        db.select().from(projectTaskChecklists).where(inArray(projectTaskChecklists.taskId, taskIds)),
        db.select().from(projectTaskComments).where(inArray(projectTaskComments.taskId, taskIds)),
        db.select().from(projectTaskAttachments).where(inArray(projectTaskAttachments.taskId, taskIds)),
      ]);

  return {
    projectBoards: boardRows,
    projectBoardMembers: boardMemberRows,
    projectBoardColumns: columnRows,
    projectTaskLabels: labelRows,
    projectTasks: taskRows,
    projectTaskLabelAssignments: assignmentRows,
    projectTaskChecklists: checklistRows,
    projectTaskComments: commentRows,
    projectTaskAttachments: attachmentRows,
  };
}

/**
 * Collects every row holding personal data for the given user, across shared
 * base tables plus Boardwold domain tables. Sensitive secret material is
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
    projectRows,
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
    collectProjectRows(userId),
  ]);

  const [webhookEventRows, webhookDeliveryRows] = await collectWebhookChildRows(webhookRows);

  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    source: 'boardwold',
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
      ...projectRows,
    },
  };
}
