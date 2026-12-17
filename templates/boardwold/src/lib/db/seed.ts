import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { createHash } from 'crypto';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';
import { encryptSecret } from '@/services/integration.security';

// Override via SEED_PASSWORD env var; defaults are for local development only.
const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Password123!!';

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

export async function seedDatabase(db: AppDatabase): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    logger.warn('Refusing to seed in production. Set NODE_ENV=development or DEMO_MODE=true to seed.');
    return;
  }

  // Idempotency guard — skip if the canonical demo admin already exists.
  // Re-running `pnpm db:seed` on a populated dev/demo database should be a
  // no-op, not a unique-constraint crash.
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, 'admin@example.com'))
    .limit(1);
  if (existing.length > 0) {
    logger.info('Seed skipped: admin@example.com already exists. Delete or truncate the users table to re-seed.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const now = new Date().toISOString();

  const adminId = uuidv4();
  const userId = uuidv4();
  const demoApiKey = `${SITE_CONFIG.apiKeys.prefix}demo_000000000000000000000000`;
  const oldDemoApiKey = `${SITE_CONFIG.apiKeys.prefix}old_0000000000000000000000000`;

  await db.transaction(async (tx) => {
    // ─── Users ──────────────────────────────────────────
    await tx.insert(schema.users)
      .values([
        {
          id: adminId,
          email: 'admin@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Admin',
          role: 'admin',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: userId,
          email: 'demo@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Demo User',
          role: 'user',
          createdAt: now,
          updatedAt: now,
        },
      ]);

    // ─── API Keys (1 active, 1 revoked) ─────────────────
    await tx.insert(schema.apiKeys)
      .values([
        {
          id: uuidv4(),
          userId,
          name: 'Production Key',
          keyPrefix: demoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(demoApiKey).digest('hex'),
          lastUsedAt: daysAgo(1),
          revokedAt: null,
          createdAt: daysAgo(60),
        },
        {
          id: uuidv4(),
          userId,
          name: 'Old Test Key',
          keyPrefix: oldDemoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(oldDemoApiKey).digest('hex'),
          lastUsedAt: daysAgo(30),
          revokedAt: daysAgo(14),
          createdAt: daysAgo(80),
        },
      ]);

    // ─── Webhook + Events + Deliveries ──────────────────
    const webhookId = uuidv4();
    const demoWebhookSecret = 'whsec_demo_000000000000000000000000000000000000000000000000';
    await tx.insert(schema.webhooks)
      .values({
        id: webhookId,
        userId,
        url: 'https://example.com/webhook',
        encryptedSecret: encryptSecret(demoWebhookSecret),
        active: true,
        createdAt: daysAgo(30),
        updatedAt: now,
      });

    const eventTypes = ['task.created', 'task.updated', 'task.comment_added', 'api_key.created', 'api_key.revoked'];
    await tx.insert(schema.webhookEvents)
      .values(eventTypes.map((et) => ({ webhookId, eventType: et })));

    for (let i = 0; i < 5; i++) {
      await tx.insert(schema.webhookDeliveries)
        .values({
          id: uuidv4(),
          webhookId,
          eventType: eventTypes[i]!,
          payload: JSON.stringify({ event: eventTypes[i], timestamp: daysAgo(i) }),
          responseStatus: 200,
          responseBody: '{"ok":true}',
          deliveredAt: daysAgo(i),
        });
    }

    // ─── Notifications (25, mix of read/unread) ─────────
    const notifTypes = ['project', 'security', 'system', 'product', 'marketing'];
    const notifTitles: Record<string, string[]> = {
      project: ['Task assigned', 'Comment added', 'Board updated', 'Checklist completed', 'Project shipped'],
      security: ['New login detected', 'Password changed', 'API key created', 'Session revoked', 'Two-factor enabled'],
      system: ['Maintenance scheduled', 'New feature available', 'Terms of service updated', 'Workspace ready', 'System update complete'],
      product: ['New feature released', 'Product update available', 'Beta access granted', 'Feature deprecated', 'Usage report ready'],
      marketing: ['Special offer available', 'Webinar invitation', 'Newsletter published', 'Community event', 'Referral reward earned'],
    };
    for (let i = 0; i < 25; i++) {
      const type = notifTypes[i % 5]!;
      const titles = notifTitles[type]!;
      await tx.insert(schema.notifications)
        .values({
          id: uuidv4(),
          userId,
          type,
          title: titles[Math.floor(i / 5)]!,
          body: `Details for notification ${i + 1}`,
          actionUrl: i % 3 === 0 ? '/settings' : null,
          readAt: i < 15 ? daysAgo(i) : null,
          createdAt: daysAgo(i),
        });
    }

    // ─── Notification Preferences (5 types) ─────────────
    for (const type of notifTypes) {
      await tx.insert(schema.notificationPreferences)
        .values({
          id: uuidv4(),
          userId,
          notificationType: type,
          emailEnabled: type !== 'system',
          inAppEnabled: true,
          createdAt: now,
          updatedAt: now,
        });
    }

    // ─── Audit Log (60 entries) ─────────────────────────
    const auditActions = [
      'user.login', 'user.logout', 'user.register', 'user.profile.update',
      'user.password.change', 'api_key.created', 'api_key.revoked',
      'webhook.created', 'webhook.updated', 'project.task.updated',
      'notification.preferences_updated', 'user.email_verify', 'user.email.change',
    ];
    for (let i = 0; i < 60; i++) {
      await tx.insert(schema.auditLog)
        .values({
          id: uuidv4(),
          userId: i % 3 === 0 ? adminId : userId,
          action: auditActions[i % auditActions.length]!,
          entityType: 'user',
          entityId: i % 3 === 0 ? adminId : userId,
          details: null,
          ipAddress: '127.0.0.1',
          userAgent: 'Mozilla/5.0',
          createdAt: daysAgo(i),
        });
    }

    // ─── Analytics Events (600, growth trend) ───────────
    const pages = ['/dashboard', '/projects', '/settings', '/api-keys', '/webhooks', '/analytics', '/notifications', '/audit-log'];
    const sources = ['direct', 'google', 'twitter', 'github', 'referral'];
    for (let i = 0; i < 600; i++) {
      // Weight towards recent dates for growth trend
      const maxDays = 90;
      const dayOffset = Math.floor(Math.pow(Math.random(), 1.5) * maxDays);
      // Cycle: session_start, page_view(s), session_end
      const posInSession = i % 3;
      const eventType = posInSession === 0 ? 'session_start' : posInSession === 2 ? 'session_end' : 'page_view';
      await tx.insert(schema.analyticsEvents)
        .values({
          id: uuidv4(),
          userId: i % 4 === 0 ? null : userId,
          eventType,
          pagePath: pages[i % pages.length]!,
          referrer: i % 5 === 0 ? 'https://google.com' : null,
          source: sources[i % sources.length]!,
          sessionId: `sess_${Math.floor(i / 3)}`,
          durationMs: eventType === 'session_end' ? Math.floor(Math.random() * 300000) + 5000 : Math.floor(Math.random() * 30000) + 1000,
          createdAt: daysAgo(dayOffset),
        });
    }

    const projectBoards = [
      {
        id: uuidv4(),
        name: 'Q2 Launch Sprint',
        slug: 'q2-launch-sprint',
        template: 'sprint',
        description: 'Everything that has to be done before the spring launch.',
      },
      {
        id: uuidv4(),
        name: 'Content Calendar',
        slug: 'content-calendar',
        template: 'content',
        description: 'Editorial workstream for campaign planning and approvals.',
      },
      {
        id: uuidv4(),
        name: 'Bug Triage',
        slug: 'bug-triage',
        template: 'bug-tracker',
        description: 'Support queue for defects, regressions, and high-priority fixes.',
      },
    ];
    await tx.insert(schema.projectBoards).values(projectBoards.map((board) => ({
      ...board,
      ownerId: adminId,
      visibility: 'team',
      createdAt: daysAgo(21),
      updatedAt: now,
    })));
    await tx.insert(schema.projectBoardMembers).values(projectBoards.flatMap((board) => [
      { boardId: board.id, userId: adminId, role: 'owner', createdAt: daysAgo(21) },
      { boardId: board.id, userId, role: 'member', createdAt: daysAgo(20) },
    ]));

    const columnBlueprint = [
      { name: 'Backlog', slug: 'backlog', wipLimit: 8 },
      { name: 'In Progress', slug: 'in-progress', wipLimit: 3 },
      { name: 'Review', slug: 'review', wipLimit: 2 },
      { name: 'Done', slug: 'done', wipLimit: 8 },
    ];
    const columnsByBoard = new Map<string, { id: string; slug: string }[]>();
    for (const board of projectBoards) {
      const columns = columnBlueprint.map((column, index) => ({
        id: uuidv4(),
        boardId: board.id,
        name: column.name,
        slug: column.slug,
        position: index,
        wipLimit: column.wipLimit,
      }));
      columnsByBoard.set(board.id, columns);
      await tx.insert(schema.projectBoardColumns).values(columns);
    }

    const labelsByBoard = new Map<string, { id: string; name: string }[]>();
    for (const board of projectBoards) {
      const labels = ['Design', 'Backend', 'Compliance', 'Customer', 'Risk'].map((name) => ({
        id: uuidv4(),
        boardId: board.id,
        name,
        colorToken: name === 'Risk' ? 'destructive' : 'accent',
        createdAt: now,
      }));
      labelsByBoard.set(board.id, labels);
      await tx.insert(schema.projectTaskLabels).values(labels);
    }

    const taskTitles = [
      'Finalise launch QA checklist',
      'Wire board switcher empty states',
      'Review audit-log export copy',
      'Prepare customer migration notes',
      'Confirm project export behaviour',
      'Attach onboarding runbook',
      'Triage mobile table overflow',
      'Approve release announcement',
      'Validate dependency warnings',
    ];
    for (const [index, title] of taskTitles.entries()) {
      const board = projectBoards[0]!;
      const columns = columnsByBoard.get(board.id)!;
      const column = columns[index % columns.length]!;
      const taskId = uuidv4();
      const labels = labelsByBoard.get(board.id)!;
      await tx.insert(schema.projectTasks).values({
        id: taskId,
        boardId: board.id,
        columnId: column.id,
        parentTaskId: null,
        assigneeId: index % 2 === 0 ? userId : adminId,
        createdById: adminId,
        title,
        description: `${title} with persisted metadata, due-date colour coding, and side-pane collaboration context.`,
        priority: index % 4 === 0 ? 'urgent' : index % 3 === 0 ? 'high' : 'medium',
        dueDate: daysAgo(index === 6 ? 1 : -index - 2),
        position: index,
        createdAt: daysAgo(10 - Math.min(index, 8)),
        updatedAt: now,
      });
      if (index === 3) {
        await tx.insert(schema.projectTasks).values({
          id: uuidv4(),
          boardId: board.id,
          columnId: column.id,
          parentTaskId: taskId,
          assigneeId: userId,
          createdById: adminId,
          title: 'Subtask: confirm stakeholder wording',
          description: 'Nested under the migration notes parent task.',
          priority: 'low',
          dueDate: daysAgo(-4),
          position: 99,
          createdAt: daysAgo(3),
          updatedAt: now,
        });
      }
      await tx.insert(schema.projectTaskLabelAssignments).values([
        { taskId, labelId: labels[index % labels.length]!.id },
        { taskId, labelId: labels[(index + 2) % labels.length]!.id },
      ]);
      await tx.insert(schema.projectTaskChecklists).values([
        { id: uuidv4(), taskId, label: 'Owner confirmed', done: index % 2 === 0, position: 0 },
        { id: uuidv4(), taskId, label: 'QA notes prepared', done: index % 3 === 0, position: 1 },
        { id: uuidv4(), taskId, label: 'Ready for handoff', done: column.slug === 'done', position: 2 },
      ]);
      await tx.insert(schema.projectTaskComments).values({
        id: uuidv4(),
        taskId,
        userId: index % 2 === 0 ? adminId : userId,
        body: `@${index % 2 === 0 ? 'demo' : 'admin'} please check the latest status before standup.`,
        mentions: [index % 2 === 0 ? userId : adminId],
        createdAt: daysAgo(Math.max(1, index)),
      });
      await tx.insert(schema.activities).values({
        id: uuidv4(),
        userId: adminId,
        entityType: 'task',
        entityId: taskId,
        type: 'seeded',
        title: `Seeded task: ${title}`,
        payload: { boardId: board.id, column: column.slug },
        createdAt: daysAgo(index + 1),
      });
    }

    for (const board of projectBoards.slice(1)) {
      const columns = columnsByBoard.get(board.id)!;
      for (let i = 0; i < 4; i++) {
        await tx.insert(schema.projectTasks).values({
          id: uuidv4(),
          boardId: board.id,
          columnId: columns[i % columns.length]!.id,
          parentTaskId: null,
          assigneeId: i % 2 === 0 ? userId : adminId,
          createdById: adminId,
          title: `${board.name} starter task ${i + 1}`,
          description: 'Template board seed content so buyers never open a blank PM workspace.',
          priority: i === 0 ? 'high' : 'medium',
          dueDate: daysAgo(-i - 5),
          position: i,
          createdAt: daysAgo(7 - i),
          updatedAt: now,
        });
      }
    }
  });

  if (!process.env.SEED_PASSWORD) {
    logger.warn('Using default demo credentials. Set SEED_PASSWORD env var before deploying.');
  }
  logger.info('Seed data inserted: admin@example.com / demo@example.com (with full demo data)');
}

// CLI entrypoint: npm run db:seed
const isMain = process.argv[1]?.includes('seed');
if (isMain) {
  import('./index')
    .then(async ({ closeDb, db }) => {
      try {
        await seedDatabase(db);
      } finally {
        await closeDb();
      }
    })
    .catch((err) => {
      logger.error({ err }, 'Seed failed');
      process.exitCode = 1;
    });
}
