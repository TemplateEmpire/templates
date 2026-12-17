import { describe, it, expect, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { seedDatabase } from '@/lib/db/seed';
import type { AppDatabase } from '@/lib/db';
import { decryptSecret } from '@/services/integration.security';

describe('seed', () => {
  let db: AppDatabase;

  beforeEach(async () => {
    const client = new PGlite();
    const pgDb = drizzle(client, { schema });
    await migrate(pgDb, { migrationsFolder: './src/lib/db/migrations' });
    db = pgDb as unknown as AppDatabase;
  });

  it('creates admin and demo users', async () => {
    await seedDatabase(db);
    const users = await db.select().from(schema.users);
    expect(users).toHaveLength(2);
    expect(users.find((u) => u.email === 'admin@example.com')).toBeDefined();
    expect(users.find((u) => u.email === 'demo@example.com')).toBeDefined();
  });

  it('sets correct roles', async () => {
    await seedDatabase(db);
    const [admin] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, 'admin@example.com'))
      .limit(1);
    expect(admin?.role).toBe('admin');
  });

  it('seeds Boardwold boards, tasks, comments, and checklist data', async () => {
    await seedDatabase(db);
    const boards = await db.select().from(schema.projectBoards);
    const tasks = await db.select().from(schema.projectTasks);
    const comments = await db.select().from(schema.projectTaskComments);
    const checklists = await db.select().from(schema.projectTaskChecklists);
    const attachments = await db.select().from(schema.projectTaskAttachments);

    expect(boards.length).toBeGreaterThanOrEqual(3);
    expect(tasks.length).toBeGreaterThan(0);
    expect(comments.length).toBeGreaterThan(0);
    expect(checklists.length).toBeGreaterThan(0);
    expect(attachments).toHaveLength(0);
    expect(attachments.some((attachment) => attachment.url === '/docs')).toBe(false);
  });

  it('seeds API keys (1 active, 1 revoked)', async () => {
    await seedDatabase(db);
    const keys = await db.select().from(schema.apiKeys);
    expect(keys).toHaveLength(2);
    expect(keys.filter((k) => k.revokedAt === null)).toHaveLength(1);
    expect(keys.filter((k) => k.revokedAt !== null)).toHaveLength(1);
  });

  it('seeds webhook with events and deliveries', async () => {
    await seedDatabase(db);
    const hooks = await db.select().from(schema.webhooks);
    expect(hooks).toHaveLength(1);
    expect(hooks[0]?.active).toBe(true);

    const events = await db.select().from(schema.webhookEvents);
    expect(events).toHaveLength(5);

    const deliveries = await db.select().from(schema.webhookDeliveries);
    expect(deliveries).toHaveLength(5);
    expect(deliveries.every((d) => d.responseStatus === 200)).toBe(true);
  });

  it('seeds webhook secrets decryptable with a dedicated encryption key', async () => {
    const previous = process.env.WEBHOOK_ENCRYPTION_KEY;
    process.env.WEBHOOK_ENCRYPTION_KEY = 'test-dedicated-webhook-encryption-key';

    try {
      await seedDatabase(db);
      const hooks = await db.select().from(schema.webhooks);
      expect(decryptSecret(hooks[0]!.encryptedSecret)).toBe(
        'whsec_demo_000000000000000000000000000000000000000000000000',
      );
    } finally {
      if (previous === undefined) {
        delete process.env.WEBHOOK_ENCRYPTION_KEY;
      } else {
        process.env.WEBHOOK_ENCRYPTION_KEY = previous;
      }
    }
  });

  it('seeds 20+ notifications with mix of read/unread', async () => {
    await seedDatabase(db);
    const notifs = await db.select().from(schema.notifications);
    expect(notifs.length).toBeGreaterThanOrEqual(20);

    const unread = notifs.filter((n) => n.readAt === null);
    const read = notifs.filter((n) => n.readAt !== null);
    expect(unread.length).toBeGreaterThan(0);
    expect(read.length).toBeGreaterThan(0);
  });

  it('seeds notification preferences for 5 types', async () => {
    await seedDatabase(db);
    const prefs = await db.select().from(schema.notificationPreferences);
    expect(prefs).toHaveLength(5);
  });

  it('seeds 50+ audit log entries', async () => {
    await seedDatabase(db);
    const logs = await db.select().from(schema.auditLog);
    expect(logs.length).toBeGreaterThanOrEqual(50);
  });

  it('seeds 500+ analytics events with growth trend', async () => {
    await seedDatabase(db);
    const events = await db.select().from(schema.analyticsEvents);
    expect(events.length).toBeGreaterThanOrEqual(500);

    // Verify growth trend: recent events should outnumber old events
    const midpoint = new Date();
    midpoint.setDate(midpoint.getDate() - 45);
    const older = events.filter((e) => new Date(e.createdAt) < midpoint);
    const newer = events.filter((e) => new Date(e.createdAt) >= midpoint);
    expect(newer.length).toBeGreaterThan(older.length);
  });
});
