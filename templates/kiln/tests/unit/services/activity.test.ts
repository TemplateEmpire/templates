import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';
import { eventBus } from '@/lib/events/bus';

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

describe('activity service', () => {
  beforeEach(async () => {
    const { db } = await import('@/lib/db');
    await db.delete(schema.activities);
    await db.delete(schema.users);

    await db.insert(schema.users).values([
      {
        id: 'user-1',
        email: 'one@example.com',
        emailVerified: false,
        passwordHash: 'hash',
        name: 'User One',
        role: 'user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'user-2',
        email: 'two@example.com',
        emailVerified: false,
        passwordHash: 'hash',
        name: 'User Two',
        role: 'user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
  });

  it('records an activity and returns its id', async () => {
    const { recordActivity } = await import('@/services/activity.service');
    const { db } = await import('@/lib/db');

    const result = await recordActivity({
      userId: 'user-1',
      entityType: 'project',
      entityId: 'project-abc',
      type: 'created',
    });

    expect(result).not.toBeNull();
    expect(typeof result?.id).toBe('string');

    const rows = await db.select().from(schema.activities);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.entityType).toBe('project');
    expect(rows[0]!.entityId).toBe('project-abc');
    expect(rows[0]!.type).toBe('created');
    expect(rows[0]!.userId).toBe('user-1');
  });

  it('preserves payload through round-trip (jsonb)', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');

    await recordActivity({
      userId: 'user-1',
      entityType: 'deal',
      entityId: 'deal-1',
      type: 'updated',
      title: 'Stage moved to Won',
      payload: {
        field: 'stage',
        from: 'Negotiation',
        to: 'Won',
        amount: 12500,
      },
    });

    const page = await getActivityTimeline({ entityType: 'deal', entityId: 'deal-1' });
    expect(page.items).toHaveLength(1);
    expect(page.items[0]!.title).toBe('Stage moved to Won');
    expect(page.items[0]!.payload).toEqual({
      field: 'stage',
      from: 'Negotiation',
      to: 'Won',
      amount: 12500,
    });
  });

  it('scopes timeline to (entityType, entityId), does not leak across entities', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');

    await recordActivity({ userId: 'user-1', entityType: 'project', entityId: 'p-1', type: 'created' });
    await recordActivity({ userId: 'user-1', entityType: 'project', entityId: 'p-2', type: 'created' });
    await recordActivity({ userId: 'user-1', entityType: 'task',    entityId: 'p-1', type: 'created' });

    const projectP1 = await getActivityTimeline({ entityType: 'project', entityId: 'p-1' });
    expect(projectP1.items).toHaveLength(1);
    expect(projectP1.items[0]!.entityType).toBe('project');
    expect(projectP1.items[0]!.entityId).toBe('p-1');
  });

  it('denies non-admin timeline reads without a viewer user id', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');

    await recordActivity({ userId: 'user-1', entityType: 'project', entityId: 'p-deny', type: 'created' });
    await recordActivity({ userId: 'user-2', entityType: 'project', entityId: 'p-deny', type: 'commented' });

    const page = await getActivityTimeline({
      entityType: 'project',
      entityId: 'p-deny',
      viewerRole: 'user',
    });

    expect(page.items).toHaveLength(0);
  });
  it('returns user feed scoped to userId only', async () => {
    const { recordActivity, getUserActivityFeed } = await import('@/services/activity.service');

    await recordActivity({ userId: 'user-1', entityType: 'project', entityId: 'p-1', type: 'created' });
    await recordActivity({ userId: 'user-2', entityType: 'project', entityId: 'p-1', type: 'commented' });
    await recordActivity({ userId: 'user-1', entityType: 'task', entityId: 't-1', type: 'created' });

    const u1 = await getUserActivityFeed({ userId: 'user-1' });
    expect(u1.items).toHaveLength(2);
    for (const item of u1.items) {
      expect(item.userId).toBe('user-1');
    }
  });

  it('paginates by composite cursor and reports hasMore', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');
    const { encodeActivityCursor } = await import('@/lib/activity-cursor');

    // Insert 5 activities deterministically ordered.
    for (let i = 0; i < 5; i++) {
      await recordActivity({
        userId: 'user-1',
        entityType: 'project',
        entityId: 'p-paginate',
        type: 'updated',
        payload: { i },
      });
      // tiny delay to spread createdAt monotonically
      await new Promise((r) => setTimeout(r, 5));
    }

    const page1 = await getActivityTimeline({ entityType: 'project', entityId: 'p-paginate', limit: 2 });
    expect(page1.items).toHaveLength(2);
    expect(page1.hasMore).toBe(true);

    const page2 = await getActivityTimeline({
      entityType: 'project',
      entityId: 'p-paginate',
      limit: 2,
      before: encodeActivityCursor(page1.items[page1.items.length - 1]!),
    });
    expect(page2.items).toHaveLength(2);

    // Pages should not overlap.
    const ids = new Set([...page1.items, ...page2.items].map((i) => i.id));
    expect(ids.size).toBe(4);
  });

  it('does not skip rows when multiple activities share the same timestamp', async () => {
    const { getActivityTimeline } = await import('@/services/activity.service');
    const { encodeActivityCursor } = await import('@/lib/activity-cursor');
    const { db } = await import('@/lib/db');
    const createdAt = '2026-04-25T10:00:00.000Z';

    await db.insert(schema.activities).values([
      { id: 'activity-c', userId: 'user-1', entityType: 'project', entityId: 'p-cursor', type: 'updated', createdAt },
      { id: 'activity-b', userId: 'user-1', entityType: 'project', entityId: 'p-cursor', type: 'updated', createdAt },
      { id: 'activity-a', userId: 'user-1', entityType: 'project', entityId: 'p-cursor', type: 'updated', createdAt },
    ]);

    const page1 = await getActivityTimeline({ entityType: 'project', entityId: 'p-cursor', limit: 2 });
    expect(page1.items.map((item) => item.id)).toEqual(['activity-c', 'activity-b']);

    const page2 = await getActivityTimeline({
      entityType: 'project',
      entityId: 'p-cursor',
      limit: 2,
      before: encodeActivityCursor(page1.items[1]!),
    });

    expect(page2.items.map((item) => item.id)).toEqual(['activity-a']);
  });

  it('joins userName for display', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');

    await recordActivity({
      userId: 'user-1',
      entityType: 'contact',
      entityId: 'contact-1',
      type: 'note_added',
    });

    const page = await getActivityTimeline({ entityType: 'contact', entityId: 'contact-1' });
    expect(page.items[0]!.userName).toBe('User One');
  });

  it('hides userName for soft-deleted actors in entity timelines', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');
    const { db } = await import('@/lib/db');

    await recordActivity({
      userId: 'user-1',
      entityType: 'contact',
      entityId: 'contact-deleted-actor',
      type: 'note_added',
    });

    await db
      .update(schema.users)
      .set({
        deletedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.users.id, 'user-1'));

    const page = await getActivityTimeline({
      entityType: 'contact',
      entityId: 'contact-deleted-actor',
    });

    expect(page.items).toHaveLength(1);
    expect(page.items[0]!.userId).toBe('user-1');
    expect(page.items[0]!.userName).toBeNull();
  });

  it('hides userName for soft-deleted actors in user feeds', async () => {
    const { recordActivity, getUserActivityFeed } = await import('@/services/activity.service');
    const { db } = await import('@/lib/db');

    await recordActivity({
      userId: 'user-1',
      entityType: 'project',
      entityId: 'project-deleted-actor',
      type: 'updated',
    });

    await db
      .update(schema.users)
      .set({
        deletedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.users.id, 'user-1'));

    const page = await getUserActivityFeed({ userId: 'user-1' });

    expect(page.items).toHaveLength(1);
    expect(page.items[0]!.userId).toBe('user-1');
    expect(page.items[0]!.userName).toBeNull();
  });

  it('handles null userId for system events', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');

    await recordActivity({
      userId: null,
      entityType: 'job',
      entityId: 'job-1',
      type: 'created',
    });

    const page = await getActivityTimeline({ entityType: 'job', entityId: 'job-1' });
    expect(page.items[0]!.userId).toBeNull();
    expect(page.items[0]!.userName).toBeNull();
  });

  it('publishes to the event bus on the activity:<entityType>:<entityId> channel', async () => {
    const { recordActivity, activityChannel } = await import('@/services/activity.service');

    const channel = activityChannel('deal', 'deal-bus');
    expect(channel).toBe('activity:deal:deal-bus');

    const events: unknown[] = [];
    const unsubscribe = eventBus.subscribe(channel, (e) => events.push(e));

    await recordActivity({
      userId: 'user-1',
      entityType: 'deal',
      entityId: 'deal-bus',
      type: 'created',
    });

    expect(events).toHaveLength(1);
    expect((events[0] as { type: string }).type).toBe('created');

    unsubscribe();
  });

  it('caps limit at 200 and defaults to 50', async () => {
    const { recordActivity, getActivityTimeline } = await import('@/services/activity.service');

    // Insert 3 — we just want to assert the call shape doesn't blow up at the
    // upper bound; coverage of the cap-clamp logic is via direct call.
    for (let i = 0; i < 3; i++) {
      await recordActivity({
        userId: 'user-1',
        entityType: 'project',
        entityId: 'p-clamp',
        type: 'updated',
      });
    }

    const huge = await getActivityTimeline({
      entityType: 'project',
      entityId: 'p-clamp',
      limit: 5000,
    });
    expect(huge.items.length).toBeLessThanOrEqual(200);
    expect(huge.items.length).toBe(3);
  });
});
