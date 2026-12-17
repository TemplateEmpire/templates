// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';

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
import * as schema from '@/lib/db/schema';
import { collectUserData } from '@/lib/compliance/dsar';

describe('collectUserData (DSAR)', () => {
  it('returns the export envelope shape with empty arrays for tables the user has no rows in', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-empty',
      email: 'empty@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Empty',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const data = await collectUserData('user-empty');
    expect(data.schemaVersion).toBe(1);
    expect(data.source).toBe('boardwold');
    expect(typeof data.exportedAt).toBe('string');
    expect(data.tables.users).toHaveLength(1);
    expect(data.tables.sessions).toEqual([]);
    expect(data.tables.projectBoards).toEqual([]);
    expect(data.tables.projectTasks).toEqual([]);
  });

  it('strips secrets (passwordHash, tokenHash, keyHash) from the export', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-secret',
      email: 'secret@example.com',
      emailVerified: true,
      passwordHash: 'super-secret-hash',
      name: 'Secret',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.sessions).values({
      id: 'sess-1',
      userId: 'user-secret',
      tokenHash: 'super-secret-token-hash',
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      createdAt: now,
    });
    await db.insert(schema.apiKeys).values({
      id: 'key-1',
      userId: 'user-secret',
      name: 'Test key',
      keyPrefix: 'app_live_abc',
      keyHash: 'super-secret-key-hash',
      createdAt: now,
    });

    const data = await collectUserData('user-secret');
    expect(JSON.stringify(data)).not.toContain('super-secret-hash');
    expect(JSON.stringify(data)).not.toContain('super-secret-token-hash');
    expect(JSON.stringify(data)).not.toContain('super-secret-key-hash');
    // But identifying metadata IS present so the user can prove they had the row.
    expect(data.tables.apiKeys[0]).toMatchObject({ name: 'Test key', keyPrefix: 'app_live_abc' });
  });

  it('includes webhookEvents and webhookDeliveries scoped to the user via webhook-id join', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-hooks',
      email: 'hooks@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Hooks',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    // user-other has their own webhook + delivery — must NOT appear in user-hooks' export.
    await db.insert(schema.users).values({
      id: 'user-other',
      email: 'other@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Other',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.webhooks).values([
      {
        id: 'wh-hooks',
        userId: 'user-hooks',
        url: 'https://hooks.example/webhook',
        encryptedSecret: 'encrypted-blob',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'wh-other',
        userId: 'user-other',
        url: 'https://other.example/webhook',
        encryptedSecret: 'encrypted-blob',
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.webhookEvents).values([
      { webhookId: 'wh-hooks', eventType: 'user.created' },
      { webhookId: 'wh-hooks', eventType: 'user.updated' },
      { webhookId: 'wh-other', eventType: 'user.created' },
    ]);
    await db.insert(schema.webhookDeliveries).values([
      {
        id: 'dlv-1',
        webhookId: 'wh-hooks',
        eventType: 'user.created',
        payload: '{}',
        responseStatus: 200,
        responseBody: 'ok',
        deliveredAt: now,
      },
      {
        id: 'dlv-2',
        webhookId: 'wh-other',
        eventType: 'user.created',
        payload: '{}',
        responseStatus: 200,
        responseBody: 'ok',
        deliveredAt: now,
      },
    ]);

    const data = await collectUserData('user-hooks');
    expect(data.tables.webhooks).toHaveLength(1);
    expect(data.tables.webhookEvents).toHaveLength(2);
    expect(data.tables.webhookDeliveries).toHaveLength(1);
    expect((data.tables.webhookDeliveries[0] as { id: string }).id).toBe('dlv-1');
  });

  it('returns empty webhook child arrays when the user has no webhooks (no SQL with empty IN ())', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-no-hooks',
      email: 'nohooks@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'NoHooks',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
    const data = await collectUserData('user-no-hooks');
    expect(data.tables.webhooks).toEqual([]);
    expect(data.tables.webhookEvents).toEqual([]);
    expect(data.tables.webhookDeliveries).toEqual([]);
  });

  it('includes Boardwold rows scoped through owned and joined boards', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'project-owner',
        email: 'owner@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Owner',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'project-member',
        email: 'member@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Member',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.projectBoards).values({
      id: 'board-owned',
      ownerId: 'project-owner',
      name: 'Owned board',
      slug: 'owned-board',
      description: 'Owned project board',
      template: 'sprint',
      visibility: 'team',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.projectBoardMembers).values([
      { boardId: 'board-owned', userId: 'project-owner', role: 'owner', createdAt: now },
      { boardId: 'board-owned', userId: 'project-member', role: 'member', createdAt: now },
    ]);
    await db.insert(schema.projectBoardColumns).values({
      id: 'column-1',
      boardId: 'board-owned',
      name: 'Backlog',
      slug: 'backlog',
      position: 0,
      wipLimit: 6,
    });
    await db.insert(schema.projectTaskLabels).values({
      id: 'label-1',
      boardId: 'board-owned',
      name: 'Compliance',
      colorToken: 'accent',
      createdAt: now,
    });
    await db.insert(schema.projectTasks).values({
      id: 'task-1',
      boardId: 'board-owned',
      columnId: 'column-1',
      assigneeId: 'project-member',
      createdById: 'project-owner',
      title: 'Export project data',
      description: 'Verify DSAR project export.',
      priority: 'high',
      position: 0,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.projectTaskLabelAssignments).values({ taskId: 'task-1', labelId: 'label-1' });
    await db.insert(schema.projectTaskChecklists).values({
      id: 'check-1',
      taskId: 'task-1',
      label: 'Evidence attached',
      done: true,
      position: 0,
    });
    await db.insert(schema.projectTaskComments).values({
      id: 'comment-1',
      taskId: 'task-1',
      userId: 'project-member',
      body: 'Ready for review.',
      mentions: ['project-owner'],
      createdAt: now,
    });
    await db.insert(schema.projectTaskAttachments).values({
      id: 'attachment-1',
      taskId: 'task-1',
      filename: 'evidence.md',
      url: '/docs/evidence.md',
      size: 512,
      createdAt: now,
    });

    const data = await collectUserData('project-member');
    expect(data.tables.projectBoards).toHaveLength(1);
    expect(data.tables.projectBoardMembers).toHaveLength(2);
    expect(data.tables.projectBoardColumns).toHaveLength(1);
    expect(data.tables.projectTaskLabels).toHaveLength(1);
    expect(data.tables.projectTasks).toHaveLength(1);
    expect(data.tables.projectTaskLabelAssignments).toHaveLength(1);
    expect(data.tables.projectTaskChecklists).toHaveLength(1);
    expect(data.tables.projectTaskComments).toHaveLength(1);
    expect(data.tables.projectTaskAttachments).toHaveLength(1);
  });

  it('only returns rows for the requested user (isolation)', async () => {
    const now = new Date().toISOString();
    await db.insert(schema.users).values([
      {
        id: 'alice',
        email: 'alice@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Alice',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bob',
        email: 'bob@example.com',
        emailVerified: true,
        passwordHash: 'hash',
        name: 'Bob',
        role: 'user',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.sessions).values([
      { id: 's-alice', userId: 'alice', tokenHash: 'a', expiresAt: new Date(Date.now() + 86400000).toISOString(), createdAt: now },
      { id: 's-bob', userId: 'bob', tokenHash: 'b', expiresAt: new Date(Date.now() + 86400000).toISOString(), createdAt: now },
    ]);

    const aliceExport = await collectUserData('alice');
    expect(aliceExport.tables.users).toHaveLength(1);
    expect((aliceExport.tables.users[0] as { id: string }).id).toBe('alice');
    expect(aliceExport.tables.sessions).toHaveLength(1);
    expect((aliceExport.tables.sessions[0] as { id: string }).id).toBe('s-alice');
  });
});
