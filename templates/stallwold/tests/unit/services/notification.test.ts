import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });

  return { db: testDb };
});

import { db } from '@/lib/db';

describe('notification service', () => {
  beforeEach(async () => {
    await db.delete(schema.notificationPreferences);
    await db.delete(schema.notifications);
    await db.delete(schema.users);

    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'test@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Test',
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const now = new Date();
    await db.insert(schema.notifications).values([
      {
        id: 'n1', userId: 'user-1', type: 'marketplace', title: 'Order paid',
        body: 'Paid', createdAt: now.toISOString(),
      },
      {
        id: 'n2', userId: 'user-1', type: 'security', title: 'New login',
        body: 'Login detected', readAt: new Date(now.getTime() - 3600000).toISOString(),
        createdAt: new Date(now.getTime() - 7200000).toISOString(),
      },
      {
        id: 'n3', userId: 'user-1', type: 'system', title: 'Maintenance',
        createdAt: new Date(now.getTime() - 86400000).toISOString(),
      },
    ]);

    await db.insert(schema.notificationPreferences).values([
      {
        id: 'pref-1', userId: 'user-1', notificationType: 'marketplace',
        emailEnabled: true, inAppEnabled: true,
        createdAt: now.toISOString(), updatedAt: now.toISOString(),
      },
      {
        id: 'pref-2', userId: 'user-1', notificationType: 'security',
        emailEnabled: true, inAppEnabled: true,
        createdAt: now.toISOString(), updatedAt: now.toISOString(),
      },
    ]);
  });

  it('lists notifications with unread count', async () => {
    const { listNotifications } = await import('@/services/notification.service');
    const result = await listNotifications('user-1', false, 20);
    expect(result.items).toHaveLength(3);
    expect(result.unreadCount).toBe(2); // n1 and n3 are unread
  });

  it('filters unread only', async () => {
    const { listNotifications } = await import('@/services/notification.service');
    const result = await listNotifications('user-1', true, 20);
    expect(result.items).toHaveLength(2);
    expect(result.items.every((n: { readAt: string | null }) => n.readAt === null)).toBe(true);
  });

  it('marks a notification as read', async () => {
    const { markRead, listNotifications } = await import('@/services/notification.service');
    await markRead('user-1', 'n1');
    const result = await listNotifications('user-1', true, 20);
    expect(result.unreadCount).toBe(1); // only n3 unread now
  });

  it('marks all as read', async () => {
    const { markAllRead, listNotifications } = await import('@/services/notification.service');
    const count = await markAllRead('user-1');
    expect(count).toBe(2);
    const result = await listNotifications('user-1', true, 20);
    expect(result.unreadCount).toBe(0);
  });

  it('returns notification preferences', async () => {
    const { getPreferences } = await import('@/services/notification.service');
    const result = await getPreferences('user-1');
    expect(result.preferences).toHaveLength(2);
    expect(result.preferences[0]!.type).toBe('marketplace');
  });

  it('updates notification preferences', async () => {
    const { updatePreferences, getPreferences } = await import('@/services/notification.service');
    await updatePreferences('user-1', [
      { type: 'marketplace', emailEnabled: false, inAppEnabled: true },
    ]);
    const result = await getPreferences('user-1');
    const marketplace = result.preferences.find((p: { type: string }) => p.type === 'marketplace');
    expect(marketplace!.emailEnabled).toBe(false);
    expect(marketplace!.inAppEnabled).toBe(true);
  });
});
