import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/email', () => ({
  mentionEmail: vi.fn((commenterName: string, taskUrl: string, body: string) => ({
    subject: `${commenterName} mentioned you`,
    html: `<p>${taskUrl}</p><p>${body}</p>`,
    text: body,
  })),
  sendEmail: vi.fn().mockResolvedValue(undefined),
}));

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

const now = '2026-05-12T10:00:00.000Z';

async function seedProjectWorkspace() {
  await db.insert(schema.users).values([
    {
      id: 'owner-1',
      email: 'owner@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Owner',
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'member-1',
      email: 'member@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Member',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'outsider-1',
      email: 'outsider@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Outsider',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    },
  ]);

  await db.insert(schema.projectBoards).values({
    id: 'board-1',
    ownerId: 'owner-1',
    name: 'Launch sprint',
    slug: 'launch-sprint',
    description: 'Demo board',
    template: 'sprint',
    visibility: 'team',
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(schema.projectBoardMembers).values([
    { boardId: 'board-1', userId: 'owner-1', role: 'owner', createdAt: now },
    { boardId: 'board-1', userId: 'member-1', role: 'member', createdAt: now },
  ]);

  await db.insert(schema.projectBoardColumns).values([
    {
      id: 'todo',
      boardId: 'board-1',
      name: 'Todo',
      slug: 'todo',
      position: 0,
      wipLimit: 10,
    },
    {
      id: 'done',
      boardId: 'board-1',
      name: 'Done',
      slug: 'done',
      position: 1,
      wipLimit: 10,
    },
  ]);
}

async function seedOtherProjectWorkspace() {
  await db.insert(schema.projectBoards).values({
    id: 'board-2',
    ownerId: 'owner-1',
    name: 'Secondary sprint',
    slug: 'secondary-sprint',
    description: 'Second demo board',
    template: 'sprint',
    visibility: 'team',
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(schema.projectBoardMembers).values([
    { boardId: 'board-2', userId: 'owner-1', role: 'owner', createdAt: now },
    { boardId: 'board-2', userId: 'member-1', role: 'member', createdAt: now },
  ]);

  await db.insert(schema.projectBoardColumns).values({
    id: 'other-todo',
    boardId: 'board-2',
    name: 'Todo',
    slug: 'todo',
    position: 0,
    wipLimit: 10,
  });
}

describe('boardwold service', () => {
  beforeEach(async () => {
    vi.clearAllMocks();

    await db.delete(schema.projectTaskAttachments);
    await db.delete(schema.projectTaskComments);
    await db.delete(schema.projectTaskChecklists);
    await db.delete(schema.projectTaskLabelAssignments);
    await db.delete(schema.projectTasks);
    await db.delete(schema.projectTaskLabels);
    await db.delete(schema.projectBoardColumns);
    await db.delete(schema.projectBoardMembers);
    await db.delete(schema.projectBoards);
    await db.delete(schema.uploads);
    await db.delete(schema.activities);
    await db.delete(schema.notifications);
    await db.delete(schema.users);

    await seedProjectWorkspace();
  });

  it('nests subtasks under their parent and keeps child tasks out of top-level columns', async () => {
    const { createProjectTask, listProjectWorkspace } = await import('@/services/boardwold.service');

    const parent = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Ship release',
      priority: 'high',
    });
    const child = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      parentTaskId: parent.id,
      title: 'Write deployment checklist',
      priority: 'medium',
    });

    const workspace = await listProjectWorkspace('owner-1');
    const tasks = workspace.boards[0]!.columns[0]!.tasks;

    expect(tasks.map((task) => task.id)).toEqual([parent.id]);
    expect(tasks[0]!.subtasks.map((task) => task.id)).toEqual([child.id]);
  });

  it('rejects parent tasks from a different board when creating or updating tasks', async () => {
    const { createProjectTask, updateProjectTask } = await import('@/services/boardwold.service');
    await seedOtherProjectWorkspace();
    const otherParent = await createProjectTask('owner-1', {
      boardId: 'board-2',
      columnId: 'other-todo',
      title: 'Other board parent',
      priority: 'medium',
    });
    const localTask = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Local task',
      priority: 'medium',
    });

    await expect(createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      parentTaskId: otherParent.id,
      title: 'Cross-board child',
      priority: 'medium',
    })).rejects.toMatchObject({
      details: [expect.objectContaining({
        field: 'parentTaskId',
        message: 'Parent task must belong to this board',
      })],
    });

    await expect(updateProjectTask('owner-1', localTask.id, {
      parentTaskId: otherParent.id,
    })).rejects.toMatchObject({
      details: [expect.objectContaining({
        field: 'parentTaskId',
        message: 'Parent task must belong to this board',
      })],
    });
  });

  it('rejects labels from a different board when creating or updating tasks', async () => {
    const { createProjectTask, updateProjectTask } = await import('@/services/boardwold.service');
    await seedOtherProjectWorkspace();
    await db.insert(schema.projectTaskLabels).values([
      {
        id: 'label-local',
        boardId: 'board-1',
        name: 'Local label',
        colorToken: 'accent',
        createdAt: now,
      },
      {
        id: 'label-foreign',
        boardId: 'board-2',
        name: 'Foreign label',
        colorToken: 'accent',
        createdAt: now,
      },
    ]);
    const task = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Local labelled task',
      priority: 'medium',
      labelIds: ['label-local'],
    });

    await expect(createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Cross-board label task',
      priority: 'medium',
      labelIds: ['label-foreign'],
    })).rejects.toMatchObject({
      details: [expect.objectContaining({
        field: 'labelIds',
        message: 'Labels must belong to this board',
      })],
    });

    await expect(updateProjectTask('owner-1', task.id, {
      labelIds: ['label-foreign'],
    })).rejects.toMatchObject({
      details: [expect.objectContaining({
        field: 'labelIds',
        message: 'Labels must belong to this board',
      })],
    });
  });

  it('requires durable upload download URLs for task attachments', async () => {
    const { addTaskAttachment, createProjectTask } = await import('@/services/boardwold.service');
    const task = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Evidence task',
      priority: 'medium',
    });

    await expect(addTaskAttachment('owner-1', task.id, {
      filename: 'release-notes.md',
      url: '/api/uploads/file/release-notes.md',
      size: 13,
    })).rejects.toThrow(/durable upload download URL/i);

    await db.insert(schema.uploads).values({
      id: '11111111-1111-4111-8111-111111111111',
      userId: 'owner-1',
      filename: 'release-notes.md',
      mimeType: 'text/markdown',
      size: 13,
      storageKey: 'uploads/owner/release-notes.md',
      storageProvider: 'local',
      createdAt: now,
    });

    const attachment = await addTaskAttachment('owner-1', task.id, {
      filename: 'release-notes.md',
      url: '/api/uploads/11111111-1111-4111-8111-111111111111/download',
      size: 13,
    });

    expect(attachment.url).toBe('/api/uploads/11111111-1111-4111-8111-111111111111/download');
  });

  it('rejects task attachments when the referenced upload is missing or owned by another user', async () => {
    const { addTaskAttachment, createProjectTask } = await import('@/services/boardwold.service');
    const task = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Attachment ownership task',
      priority: 'medium',
    });
    await db.insert(schema.uploads).values({
      id: '22222222-2222-4222-8222-222222222222',
      userId: 'member-1',
      filename: 'foreign-notes.md',
      mimeType: 'text/markdown',
      size: 21,
      storageKey: 'uploads/member/foreign-notes.md',
      storageProvider: 'local',
      createdAt: now,
    });

    await expect(addTaskAttachment('owner-1', task.id, {
      filename: 'missing.md',
      url: '/api/uploads/33333333-3333-4333-8333-333333333333/download',
      size: 13,
    })).rejects.toThrow(/upload not found/i);

    await expect(addTaskAttachment('owner-1', task.id, {
      filename: 'foreign-notes.md',
      url: '/api/uploads/22222222-2222-4222-8222-222222222222/download',
      size: 21,
    })).rejects.toThrow(/upload not found/i);
  });

  it('creates in-app notifications for mentioned board members only', async () => {
    const { addTaskComment, createProjectTask } = await import('@/services/boardwold.service');

    const task = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Confirm launch copy',
      priority: 'medium',
    });

    await addTaskComment('owner-1', task.id, {
      body: '@member-1 please review this before launch',
      mentions: ['member-1', 'outsider-1', 'owner-1'],
    });

    const notifications = await db.select()
      .from(schema.notifications)
      .where(eq(schema.notifications.type, 'project.mention'));

    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      userId: 'member-1',
      title: 'Mentioned on Confirm launch copy',
      actionUrl: `/projects?task=${task.id}`,
    });
  });

  it('sends transactional mention emails to mentioned board members', async () => {
    const { addTaskComment, createProjectTask } = await import('@/services/boardwold.service');
    const { mentionEmail, sendEmail } = await import('@/lib/email');

    const task = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Review release notes',
      priority: 'medium',
    });

    await addTaskComment('owner-1', task.id, {
      body: '@member-1 can you review the launch notes?',
      mentions: ['member-1', 'outsider-1'],
    });

    expect(mentionEmail).toHaveBeenCalledWith(
      'Owner',
      `/projects?task=${task.id}`,
      '@member-1 can you review the launch notes?',
    );
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'member@example.com',
      subject: 'Owner mentioned you',
    }));
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it('creates in-app notifications when a board member is assigned a task', async () => {
    const { createProjectTask, updateProjectTask } = await import('@/services/boardwold.service');

    const task = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Prepare task handoff',
      assigneeId: 'member-1',
      priority: 'medium',
    });

    await updateProjectTask('owner-1', task.id, { assigneeId: 'owner-1' });
    await updateProjectTask('owner-1', task.id, { assigneeId: 'member-1' });

    const notifications = await db.select()
      .from(schema.notifications)
      .where(eq(schema.notifications.type, 'project.task_assigned'));

    expect(notifications).toEqual([
      expect.objectContaining({
        userId: 'member-1',
        title: 'Task assigned: Prepare task handoff',
        actionUrl: `/projects?task=${task.id}`,
      }),
      expect.objectContaining({
        userId: 'owner-1',
        title: 'Task assigned: Prepare task handoff',
        actionUrl: `/projects?task=${task.id}`,
      }),
      expect.objectContaining({
        userId: 'member-1',
        title: 'Task assigned: Prepare task handoff',
        actionUrl: `/projects?task=${task.id}`,
      }),
    ]);
  });

  it('creates non-duplicated due-soon notifications for assigned upcoming tasks', async () => {
    const service = await import('@/services/boardwold.service');
    const dueTask = await service.createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Review launch blockers',
      assigneeId: 'member-1',
      priority: 'high',
      dueDate: '2026-05-13T10:00:00.000Z',
    });

    const notifier = service as unknown as {
      createDueSoonTaskNotifications: (nowIso: string) => Promise<{ created: number }>;
    };

    await expect(notifier.createDueSoonTaskNotifications(now)).resolves.toEqual({ created: 1 });
    await expect(notifier.createDueSoonTaskNotifications(now)).resolves.toEqual({ created: 0 });

    const notifications = await db.select()
      .from(schema.notifications)
      .where(eq(schema.notifications.type, 'project.task_due_soon'));

    expect(notifications).toEqual([
      expect.objectContaining({
        userId: 'member-1',
        title: 'Task due soon: Review launch blockers',
        actionUrl: `/projects?task=${dueTask.id}`,
      }),
    ]);
  });

  it('publishes realtime workspace events to board members when tasks change', async () => {
    const service = await import('@/services/boardwold.service');
    const { eventBus } = await import('@/lib/events/bus');
    const ownerEvents: unknown[] = [];
    const memberEvents: unknown[] = [];
    const outsiderEvents: unknown[] = [];
    const unsubscribeOwner = eventBus.subscribe(service.projectHubWorkspaceChannel('owner-1'), (event) => ownerEvents.push(event));
    const unsubscribeMember = eventBus.subscribe(service.projectHubWorkspaceChannel('member-1'), (event) => memberEvents.push(event));
    const unsubscribeOutsider = eventBus.subscribe(service.projectHubWorkspaceChannel('outsider-1'), (event) => outsiderEvents.push(event));

    try {
      const task = await service.createProjectTask('owner-1', {
        boardId: 'board-1',
        columnId: 'todo',
        title: 'Publish release plan',
        priority: 'high',
      });

      expect(ownerEvents).toEqual([expect.objectContaining({
        type: 'task.created',
        boardId: 'board-1',
        taskId: task.id,
        title: 'Publish release plan',
      })]);
      expect(memberEvents).toEqual(ownerEvents);
      expect(outsiderEvents).toEqual([]);
    } finally {
      unsubscribeOwner();
      unsubscribeMember();
      unsubscribeOutsider();
    }
  });

  it('finds tasks by assigned member name and email', async () => {
    const { createProjectTask, searchTasks } = await import('@/services/boardwold.service');

    const task = await createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Prepare partner onboarding',
      assigneeId: 'member-1',
      priority: 'medium',
    });

    await expect(searchTasks('owner-1', 'member@example.com')).resolves.toEqual([
      expect.objectContaining({ id: task.id, title: 'Prepare partner onboarding' }),
    ]);
    await expect(searchTasks('owner-1', 'Member')).resolves.toEqual([
      expect.objectContaining({ id: task.id, title: 'Prepare partner onboarding' }),
    ]);
  });

  it('lets board managers add, update, and remove existing users as board members', async () => {
    const service = await import('@/services/boardwold.service');
    const managerApi = service as unknown as {
      upsertBoardMember: (userId: string, boardId: string, input: { email: string; role: string }) => Promise<unknown>;
      removeBoardMember: (userId: string, boardId: string, memberUserId: string) => Promise<unknown>;
    };

    await managerApi.upsertBoardMember('owner-1', 'board-1', {
      email: 'outsider@example.com',
      role: 'admin',
    });
    let workspace = await service.listProjectWorkspace('owner-1');
    expect(workspace.boards[0]!.members).toContainEqual(expect.objectContaining({
      id: 'outsider-1',
      role: 'admin',
    }));

    await managerApi.upsertBoardMember('owner-1', 'board-1', {
      email: 'outsider@example.com',
      role: 'member',
    });
    workspace = await service.listProjectWorkspace('owner-1');
    expect(workspace.boards[0]!.members).toContainEqual(expect.objectContaining({
      id: 'outsider-1',
      role: 'member',
    }));
    const notifications = await db.select()
      .from(schema.notifications)
      .where(eq(schema.notifications.type, 'project.member_added'));
    expect(notifications.map((notification) => notification.body)).toContain(
      'Your role on a board is member.',
    );

    await managerApi.removeBoardMember('owner-1', 'board-1', 'outsider-1');
    workspace = await service.listProjectWorkspace('owner-1');
    expect(workspace.boards[0]!.members.map((member) => member.id)).not.toContain('outsider-1');
  });

  it('preserves board owners when member upserts target the owner email', async () => {
    const service = await import('@/services/boardwold.service');
    const managerApi = service as unknown as {
      upsertBoardMember: (userId: string, boardId: string, input: { email: string; role: string }) => Promise<unknown>;
    };

    await managerApi.upsertBoardMember('owner-1', 'board-1', {
      email: 'owner@example.com',
      role: 'member',
    });

    const workspace = await service.listProjectWorkspace('owner-1');
    expect(workspace.boards[0]!.members).toContainEqual(expect.objectContaining({
      id: 'owner-1',
      role: 'owner',
    }));
  });

  it('keeps active subtasks visible when their parent is archived', async () => {
    const service = await import('@/services/boardwold.service');
    const parent = await service.createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Archived parent',
      priority: 'medium',
    });
    const child = await service.createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      parentTaskId: parent.id,
      title: 'Still active child',
      priority: 'medium',
    });

    await service.updateProjectTask('owner-1', parent.id, { archived: true });

    const workspace = await service.listProjectWorkspace('owner-1');
    const board = workspace.boards[0]!;
    expect(board.archivedTasks.map((task) => task.id)).toContain(parent.id);
    expect(board.columns[0]!.tasks).toContainEqual(expect.objectContaining({
      id: child.id,
      title: 'Still active child',
    }));
  });

  it('keeps archived tasks out of active columns and supports restore plus permanent delete', async () => {
    const service = await import('@/services/boardwold.service');
    const archiveApi = service as unknown as {
      deleteProjectTask: (userId: string, taskId: string) => Promise<void>;
    };

    const task = await service.createProjectTask('owner-1', {
      boardId: 'board-1',
      columnId: 'todo',
      title: 'Archive-ready task',
      priority: 'low',
    });

    await service.updateProjectTask('owner-1', task.id, { archived: true });
    let workspace = await service.listProjectWorkspace('owner-1');
    const archivedBoard = workspace.boards[0] as typeof workspace.boards[number] & {
      archivedTasks: { id: string; title: string }[];
    };
    expect(archivedBoard.columns[0]!.tasks.map((activeTask) => activeTask.id)).not.toContain(task.id);
    expect(archivedBoard.archivedTasks).toContainEqual(expect.objectContaining({
      id: task.id,
      title: 'Archive-ready task',
    }));

    await service.updateProjectTask('owner-1', task.id, { archived: false });
    workspace = await service.listProjectWorkspace('owner-1');
    expect(workspace.boards[0]!.columns[0]!.tasks.map((activeTask) => activeTask.id)).toContain(task.id);

    await service.updateProjectTask('owner-1', task.id, { archived: true });
    await archiveApi.deleteProjectTask('owner-1', task.id);
    workspace = await service.listProjectWorkspace('owner-1');
    const afterDeleteBoard = workspace.boards[0] as typeof workspace.boards[number] & {
      archivedTasks: { id: string; title: string }[];
    };
    expect(afterDeleteBoard.archivedTasks.map((archivedTask) => archivedTask.id)).not.toContain(task.id);
  });
});
