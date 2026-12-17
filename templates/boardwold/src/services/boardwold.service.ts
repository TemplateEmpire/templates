import { v4 as uuidv4 } from 'uuid';
import { and, asc, desc, eq, inArray, isNotNull, isNull, or, sql } from 'drizzle-orm';
import { z } from 'zod';

import { db } from '@/lib/db';
import * as schema from '@/lib/db/schema';
import { eventBus } from '@/lib/events/bus';
import { mentionEmail, sendEmail } from '@/lib/email';
import { ForbiddenError, NotFoundError, ValidationError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { getUploadById } from '@/services/uploads.service';

export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';

export const createTaskSchema = z.object({
  boardId: z.string().min(1),
  columnId: z.string().min(1),
  title: z.string().min(2).max(180),
  description: z.string().max(4000).optional(),
  assigneeId: z.string().min(1).nullable().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  dueDate: z.string().datetime().nullable().optional(),
  parentTaskId: z.string().min(1).nullable().optional(),
  labelIds: z.array(z.string()).default([]),
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  archived: z.boolean().optional(),
});

export const updateBoardSchema = z.object({
  name: z.string().min(2).max(140).optional(),
  description: z.string().max(1000).nullable().optional(),
  visibility: z.enum(['private', 'team']).optional(),
});

export const updateColumnSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  wipLimit: z.number().int().min(1).max(50).optional(),
});

export const boardMemberSchema = z.object({
  email: z.string().email().transform((value) => value.toLowerCase()),
  role: z.enum(['admin', 'member']).default('member'),
});

export const checklistItemSchema = z.object({
  label: z.string().min(2).max(180),
});

export const updateChecklistItemSchema = z.object({
  label: z.string().min(2).max(180).optional(),
  done: z.boolean().optional(),
}).refine((value) => value.label !== undefined || value.done !== undefined, {
  message: 'Provide at least one checklist update',
});

export const attachmentSchema = z.object({
  filename: z.string().min(2).max(180),
  url: z.string()
    .regex(
      /^\/api\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/download$/i,
      'Attachment URL must be a durable upload download URL',
    ),
  size: z.number().int().min(0).max(25_000_000).default(0),
});

export const quickAddSchema = z.object({
  boardId: z.string().min(1),
  title: z.string().min(2).max(180),
});

export const commentSchema = z.object({
  body: z.string().min(2).max(2000),
  mentions: z.array(z.string()).default([]),
});

export const createBoardFromTemplateSchema = z.object({
  templateId: z.string().min(1),
  name: z.string().trim().min(2).max(140).optional(),
});

const boardTemplates = [
  {
    id: 'sprint',
    name: 'Sprint board',
    description: 'Backlog, In Progress, Review, and Done columns with tight WIP controls.',
    columns: [
      { name: 'Backlog', wipLimit: 8 },
      { name: 'In Progress', wipLimit: 3 },
      { name: 'Review', wipLimit: 3 },
      { name: 'Done', wipLimit: 8 },
    ],
  },
  {
    id: 'content',
    name: 'Content calendar',
    description: 'Editorial workflow for planned, drafting, review, and published content.',
    columns: [
      { name: 'Ideas', wipLimit: 8 },
      { name: 'Drafting', wipLimit: 3 },
      { name: 'Review', wipLimit: 3 },
      { name: 'Published', wipLimit: 8 },
    ],
  },
  {
    id: 'support',
    name: 'Support queue',
    description: 'Triage, investigating, waiting, and resolved queues for service teams.',
    columns: [
      { name: 'Triage', wipLimit: 8 },
      { name: 'Investigating', wipLimit: 3 },
      { name: 'Waiting', wipLimit: 3 },
      { name: 'Resolved', wipLimit: 8 },
    ],
  },
] as const;

type TaskRecord = typeof schema.projectTasks.$inferSelect;

interface WorkspaceTask extends TaskRecord {
  assigneeName: string | null;
  columnSlug: string;
  labels: { id: string; name: string; colorToken: string }[];
  checklist: { id: string; label: string; done: boolean; position: number }[];
  comments: { id: string; body: string; authorName: string | null; createdAt: string }[];
  attachments: { id: string; filename: string; url: string; size: number }[];
  dueState: 'upcoming' | 'soon' | 'overdue' | 'none';
  subtasks: WorkspaceTask[];
}

export interface ProjectWorkspace {
  boards: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    template: string;
    visibility: string;
    columns: {
      id: string;
      name: string;
      slug: string;
      position: number;
      wipLimit: number;
      isOverLimit: boolean;
      tasks: WorkspaceTask[];
    }[];
    archivedTasks: WorkspaceTask[];
    labels: { id: string; name: string; colorToken: string }[];
    members: { id: string; name: string; email: string; role: string }[];
  }[];
}

export interface BoardwoldEvent {
  type:
    | 'task.created'
    | 'task.updated'
    | 'task.comment_added'
    | 'task.checklist_added'
    | 'task.checklist_updated'
    | 'task.attachment_added'
    | 'task.deleted'
    | 'board.created'
    | 'board.settings_updated'
    | 'board.column_updated'
    | 'board.member_updated';
  boardId: string;
  taskId?: string;
  title: string;
  createdAt: string;
}

export function projectHubWorkspaceChannel(userId: string): string {
  return `boardwold:workspace:${userId}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function dueState(dueDate: string | null): WorkspaceTask['dueState'] {
  if (!dueDate) return 'none';
  // A task is due by the end of its day, so it is not late until the next one.
  const diff = new Date(dueDate).getTime() + DAY_MS - Date.now();
  if (diff < 0) return 'overdue';
  if (diff <= 3 * DAY_MS) return 'soon';
  return 'upcoming';
}

async function publishBoardwoldEvent(
  boardId: string,
  event: Omit<BoardwoldEvent, 'boardId' | 'createdAt'> & { createdAt?: string },
): Promise<void> {
  const members = await db
    .select({ userId: schema.projectBoardMembers.userId })
    .from(schema.projectBoardMembers)
    .where(eq(schema.projectBoardMembers.boardId, boardId));
  const payload: BoardwoldEvent = {
    ...event,
    boardId,
    createdAt: event.createdAt ?? new Date().toISOString(),
  };
  for (const member of members) {
    eventBus.publish(projectHubWorkspaceChannel(member.userId), payload);
  }
}

async function assertBoardMember(userId: string, boardId: string) {
  const [member] = await db
    .select({ boardId: schema.projectBoardMembers.boardId })
    .from(schema.projectBoardMembers)
    .where(and(
      eq(schema.projectBoardMembers.userId, userId),
      eq(schema.projectBoardMembers.boardId, boardId),
    ))
    .limit(1);
  if (!member) throw new ForbiddenError('Board access denied');
}

async function assertAssignableMember(assigneeId: string, boardId: string) {
  const [member] = await db
    .select({ userId: schema.projectBoardMembers.userId })
    .from(schema.projectBoardMembers)
    .innerJoin(schema.users, eq(schema.projectBoardMembers.userId, schema.users.id))
    .where(and(
      eq(schema.projectBoardMembers.userId, assigneeId),
      eq(schema.projectBoardMembers.boardId, boardId),
      isNull(schema.users.deletedAt),
    ))
    .limit(1);
  if (!member) {
    throw new ValidationError([{ field: 'assigneeId', message: 'Assignee must be an active board member' }]);
  }
}

async function assertBoardManager(userId: string, boardId: string) {
  const [member] = await db
    .select({ role: schema.projectBoardMembers.role })
    .from(schema.projectBoardMembers)
    .where(and(
      eq(schema.projectBoardMembers.userId, userId),
      eq(schema.projectBoardMembers.boardId, boardId),
    ))
    .limit(1);
  if (!member || !['owner', 'admin'].includes(member.role)) {
    throw new ForbiddenError('Only board owners and admins can update board settings');
  }
}

async function getTaskForUser(userId: string, taskId: string) {
  const [task] = await db
    .select({ task: schema.projectTasks })
    .from(schema.projectTasks)
    .innerJoin(schema.projectBoardMembers, eq(schema.projectTasks.boardId, schema.projectBoardMembers.boardId))
    .where(and(
      eq(schema.projectTasks.id, taskId),
      eq(schema.projectBoardMembers.userId, userId),
    ))
    .limit(1);
  if (!task) throw new NotFoundError('Task', taskId);
  return task.task;
}

export async function assertBoardwoldActivityAccess(
  userId: string,
  role: string,
  entityType: string,
  entityId: string,
): Promise<boolean> {
  if (role === 'admin') return true;

  if (entityType === 'project_board') {
    await assertBoardMember(userId, entityId);
    return true;
  }

  if (entityType === 'task') {
    const [task] = await db
      .select({ id: schema.projectTasks.id })
      .from(schema.projectTasks)
      .innerJoin(
        schema.projectBoardMembers,
        eq(schema.projectTasks.boardId, schema.projectBoardMembers.boardId),
      )
      .where(and(
        eq(schema.projectTasks.id, entityId),
        eq(schema.projectBoardMembers.userId, userId),
      ))
      .limit(1);
    if (!task) throw new ForbiddenError('Task activity access denied');
    return true;
  }

  return false;
}

async function getColumnForBoard(boardId: string, columnId: string) {
  const [column] = await db.select().from(schema.projectBoardColumns)
    .where(and(eq(schema.projectBoardColumns.id, columnId), eq(schema.projectBoardColumns.boardId, boardId)))
    .limit(1);
  if (!column) {
    throw new ValidationError([{ field: 'columnId', message: 'Column does not belong to this board' }]);
  }
  return column;
}

async function assertParentTaskForBoard(parentTaskId: string | null | undefined, boardId: string) {
  if (!parentTaskId) return;
  const [parent] = await db
    .select({ id: schema.projectTasks.id })
    .from(schema.projectTasks)
    .where(and(
      eq(schema.projectTasks.id, parentTaskId),
      eq(schema.projectTasks.boardId, boardId),
    ))
    .limit(1);
  if (!parent) {
    throw new ValidationError([{ field: 'parentTaskId', message: 'Parent task must belong to this board' }]);
  }
}

async function assertLabelsForBoard(labelIds: string[] | undefined, boardId: string) {
  const uniqueLabelIds = Array.from(new Set(labelIds ?? []));
  if (uniqueLabelIds.length === 0) return;
  const labels = await db
    .select({ id: schema.projectTaskLabels.id })
    .from(schema.projectTaskLabels)
    .where(and(
      inArray(schema.projectTaskLabels.id, uniqueLabelIds),
      eq(schema.projectTaskLabels.boardId, boardId),
    ));
  if (labels.length !== uniqueLabelIds.length) {
    throw new ValidationError([{ field: 'labelIds', message: 'Labels must belong to this board' }]);
  }
}

async function assertColumnCapacity(columnId: string, excludeTaskId?: string) {
  const [column] = await db.select().from(schema.projectBoardColumns)
    .where(eq(schema.projectBoardColumns.id, columnId))
    .limit(1);
  if (!column) {
    throw new ValidationError([{ field: 'columnId', message: 'Column was not found' }]);
  }

  const [countResult] = await db.select({ count: sql<number>`count(*)::int` })
    .from(schema.projectTasks)
    .where(excludeTaskId
      ? and(
        eq(schema.projectTasks.columnId, columnId),
        isNull(schema.projectTasks.archivedAt),
        sql`${schema.projectTasks.id} <> ${excludeTaskId}`,
      )
      : and(eq(schema.projectTasks.columnId, columnId), isNull(schema.projectTasks.archivedAt)));
  if ((countResult?.count ?? 0) >= column.wipLimit) {
    throw new ValidationError([{ field: 'columnId', message: `${column.name} is full. Move a task out or raise its limit first.` }]);
  }
}

export function listBoardTemplates() {
  return boardTemplates;
}

function slugifyBoardName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90) || 'project-board';
}

export async function createBoardFromTemplate(userId: string, input: unknown) {
  const data = createBoardFromTemplateSchema.parse(input);
  const template = boardTemplates.find((item) => item.id === data.templateId);
  if (!template) {
    throw new ValidationError([{ field: 'templateId', message: 'Board template was not found' }]);
  }

  const now = new Date().toISOString();
  const boardId = uuidv4();
  const boardName = data.name?.trim() || template.name;
  const slug = `${slugifyBoardName(boardName)}-${boardId.slice(0, 8)}`;
  const columnRows = template.columns.map((column, position) => ({
    id: uuidv4(),
    boardId,
    name: column.name,
    slug: slugifyBoardName(column.name),
    position,
    wipLimit: column.wipLimit,
  }));
  const labelRows = ['Planning', 'Delivery', 'Risk'].map((name) => ({
    id: uuidv4(),
    boardId,
    name,
    colorToken: name === 'Risk' ? 'destructive' : 'accent',
    createdAt: now,
  }));

  await db.transaction(async (tx) => {
    await tx.insert(schema.projectBoards).values({
      id: boardId,
      ownerId: userId,
      name: boardName,
      slug,
      description: template.description,
      template: template.id,
      visibility: 'team',
      createdAt: now,
      updatedAt: now,
    });
    await tx.insert(schema.projectBoardMembers).values({
      boardId,
      userId,
      role: 'owner',
      createdAt: now,
    });
    await tx.insert(schema.projectBoardColumns).values(columnRows);
    await tx.insert(schema.projectTaskLabels).values(labelRows);
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'project_board',
      entityId: boardId,
      type: 'created',
      title: `Created board from template: ${template.name}`,
      payload: { templateId: template.id, columns: template.columns },
      createdAt: now,
    });
  });

  await publishBoardwoldEvent(boardId, {
    type: 'board.created',
    title: `Created board: ${boardName}`,
    createdAt: now,
  });

  return { boardId, workspace: await listProjectWorkspace(userId) };
}

export async function listProjectWorkspace(userId: string): Promise<ProjectWorkspace> {
  const boards = await db
    .select({
      id: schema.projectBoards.id,
      name: schema.projectBoards.name,
      slug: schema.projectBoards.slug,
      description: schema.projectBoards.description,
      template: schema.projectBoards.template,
      visibility: schema.projectBoards.visibility,
    })
    .from(schema.projectBoards)
    .innerJoin(schema.projectBoardMembers, eq(schema.projectBoards.id, schema.projectBoardMembers.boardId))
    .where(eq(schema.projectBoardMembers.userId, userId))
    .orderBy(
      sql`case when ${schema.projectBoards.slug} = 'q2-launch-sprint' then 0 else 1 end`,
      asc(schema.projectBoards.name),
    );

  if (boards.length === 0) return { boards: [] };
  const boardIds = boards.map((board) => board.id);

  const [columns, members, labels, tasks] =
    await Promise.all([
      db.select().from(schema.projectBoardColumns)
        .where(inArray(schema.projectBoardColumns.boardId, boardIds))
        .orderBy(asc(schema.projectBoardColumns.position)),
      db.select({
        boardId: schema.projectBoardMembers.boardId,
        role: schema.projectBoardMembers.role,
        id: schema.users.id,
        name: schema.users.name,
        email: schema.users.email,
      })
        .from(schema.projectBoardMembers)
        .innerJoin(schema.users, eq(schema.projectBoardMembers.userId, schema.users.id))
        .where(inArray(schema.projectBoardMembers.boardId, boardIds)),
      db.select().from(schema.projectTaskLabels)
        .where(inArray(schema.projectTaskLabels.boardId, boardIds)),
      db.select({
        id: schema.projectTasks.id,
        boardId: schema.projectTasks.boardId,
        columnId: schema.projectTasks.columnId,
        parentTaskId: schema.projectTasks.parentTaskId,
        assigneeId: schema.projectTasks.assigneeId,
        createdById: schema.projectTasks.createdById,
        title: schema.projectTasks.title,
        description: schema.projectTasks.description,
        priority: schema.projectTasks.priority,
        dueDate: schema.projectTasks.dueDate,
        position: schema.projectTasks.position,
        archivedAt: schema.projectTasks.archivedAt,
        createdAt: schema.projectTasks.createdAt,
        updatedAt: schema.projectTasks.updatedAt,
        assigneeName: schema.users.name,
        columnSlug: schema.projectBoardColumns.slug,
      })
        .from(schema.projectTasks)
        .innerJoin(schema.projectBoardColumns, eq(schema.projectTasks.columnId, schema.projectBoardColumns.id))
        .leftJoin(schema.users, eq(schema.projectTasks.assigneeId, schema.users.id))
        .where(inArray(schema.projectTasks.boardId, boardIds))
        .orderBy(asc(schema.projectTasks.position)),
    ]);

  const taskIds = tasks.map((task) => task.id);
  const [checklist, comments, attachments, labelLinks] = taskIds.length > 0
    ? await Promise.all([
        db.select().from(schema.projectTaskChecklists)
          .where(inArray(schema.projectTaskChecklists.taskId, taskIds)),
        db.select({
          id: schema.projectTaskComments.id,
          taskId: schema.projectTaskComments.taskId,
          body: schema.projectTaskComments.body,
          createdAt: schema.projectTaskComments.createdAt,
          authorName: schema.users.name,
        })
          .from(schema.projectTaskComments)
          .leftJoin(schema.users, eq(schema.projectTaskComments.userId, schema.users.id))
          .where(inArray(schema.projectTaskComments.taskId, taskIds))
          .orderBy(desc(schema.projectTaskComments.createdAt)),
        db.select().from(schema.projectTaskAttachments)
          .where(inArray(schema.projectTaskAttachments.taskId, taskIds)),
        db.select({
          taskId: schema.projectTaskLabelAssignments.taskId,
          labelId: schema.projectTaskLabelAssignments.labelId,
          name: schema.projectTaskLabels.name,
          colorToken: schema.projectTaskLabels.colorToken,
        })
          .from(schema.projectTaskLabelAssignments)
          .innerJoin(schema.projectTaskLabels, eq(schema.projectTaskLabelAssignments.labelId, schema.projectTaskLabels.id))
          .where(inArray(schema.projectTaskLabelAssignments.taskId, taskIds)),
      ])
    : [[], [], [], []];

  const visibleTaskIds = new Set(taskIds);
  const taskExtras = {
    checklist: checklist.filter((item) => visibleTaskIds.has(item.taskId)),
    comments: comments.filter((item) => visibleTaskIds.has(item.taskId)),
    attachments: attachments.filter((item) => visibleTaskIds.has(item.taskId)),
    labelLinks: labelLinks.filter((item) => visibleTaskIds.has(item.taskId)),
  };

  const taskMap = new Map<string, WorkspaceTask>();
  for (const task of tasks) {
    taskMap.set(task.id, {
      ...task,
      labels: taskExtras.labelLinks
        .filter((link) => link.taskId === task.id)
        .map((link) => ({ id: link.labelId, name: link.name, colorToken: link.colorToken })),
      checklist: taskExtras.checklist.filter((item) => item.taskId === task.id),
      comments: taskExtras.comments.filter((item) => item.taskId === task.id),
      attachments: taskExtras.attachments.filter((item) => item.taskId === task.id),
      dueState: dueState(task.dueDate),
      subtasks: [],
    });
  }

  for (const task of taskMap.values()) {
    if (!task.parentTaskId) continue;
    const parent = taskMap.get(task.parentTaskId);
    if (parent && Boolean(parent.archivedAt) === Boolean(task.archivedAt)) parent.subtasks.push(task);
  }

  return {
    boards: boards.map((board) => ({
      ...board,
      members: members
        .filter((member) => member.boardId === board.id)
        .map((member) => ({
          id: member.id,
          name: member.name,
          email: member.email,
          role: member.role,
        })),
      labels: labels.filter((label) => label.boardId === board.id),
      columns: columns.filter((column) => column.boardId === board.id).map((column) => {
        const columnTasks = tasks
          .filter((task) => {
            const parent = task.parentTaskId ? taskMap.get(task.parentTaskId) : null;
            return task.columnId === column.id
              && !task.archivedAt
              && (!parent || Boolean(parent.archivedAt));
          })
          .map((task) => taskMap.get(task.id)!)
          .filter(Boolean);
        return {
          id: column.id,
          name: column.name,
          slug: column.slug,
          position: column.position,
          wipLimit: column.wipLimit,
          isOverLimit: columnTasks.length > column.wipLimit,
          tasks: columnTasks,
        };
      }),
      archivedTasks: tasks
        .filter((task) => task.boardId === board.id
          && task.archivedAt
          && (!task.parentTaskId || !taskMap.get(task.parentTaskId)?.archivedAt))
        .map((task) => taskMap.get(task.id)!)
        .filter(Boolean),
    })),
  };
}

export async function createProjectTask(userId: string, input: unknown) {
  const data = createTaskSchema.parse(input);
  await assertBoardMember(userId, data.boardId);
  if (data.assigneeId) await assertAssignableMember(data.assigneeId, data.boardId);
  await assertParentTaskForBoard(data.parentTaskId, data.boardId);
  await assertLabelsForBoard(data.labelIds, data.boardId);
  const [column] = await db.select().from(schema.projectBoardColumns)
    .where(and(eq(schema.projectBoardColumns.id, data.columnId), eq(schema.projectBoardColumns.boardId, data.boardId)))
    .limit(1);
  if (!column) {
    throw new ValidationError([{ field: 'columnId', message: 'Column does not belong to this board' }]);
  }
  await assertColumnCapacity(column.id);

  const now = new Date().toISOString();
  const [positionResult] = await db.select({ count: sql<number>`count(*)::int` })
    .from(schema.projectTasks)
    .where(eq(schema.projectTasks.columnId, data.columnId));
  const taskId = uuidv4();

  await db.transaction(async (tx) => {
    await tx.insert(schema.projectTasks).values({
      id: taskId,
      boardId: data.boardId,
      columnId: data.columnId,
      parentTaskId: data.parentTaskId ?? null,
      assigneeId: data.assigneeId ?? userId,
      createdById: userId,
      title: data.title,
      description: data.description ?? null,
      priority: data.priority,
      dueDate: data.dueDate ?? null,
      position: positionResult?.count ?? 0,
      createdAt: now,
      updatedAt: now,
    });
    if (data.labelIds.length > 0) {
      await tx.insert(schema.projectTaskLabelAssignments)
        .values(data.labelIds.map((labelId) => ({ taskId, labelId })))
        .onConflictDoNothing();
    }
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'task',
      entityId: taskId,
      type: 'created',
      title: `Created task: ${data.title}`,
      payload: { boardId: data.boardId, priority: data.priority },
      createdAt: now,
    });
    if (data.assigneeId) {
      await tx.insert(schema.notifications).values({
        id: uuidv4(),
        userId: data.assigneeId,
        type: 'project.task_assigned',
        title: `Task assigned: ${data.title}`,
        body: `You were assigned to ${data.title}.`,
        actionUrl: `/projects?task=${taskId}`,
        createdAt: now,
      });
    }
  });

  await publishBoardwoldEvent(data.boardId, {
    type: 'task.created',
    taskId,
    title: data.title,
    createdAt: now,
  });

  return getTaskForUser(userId, taskId);
}

export async function quickAddTask(userId: string, input: unknown) {
  const data = quickAddSchema.parse(input);
  await assertBoardMember(userId, data.boardId);
  const [firstColumn] = await db.select().from(schema.projectBoardColumns)
    .where(eq(schema.projectBoardColumns.boardId, data.boardId))
    .orderBy(asc(schema.projectBoardColumns.position))
    .limit(1);
  if (!firstColumn) {
    throw new ValidationError([{ field: 'boardId', message: 'Board has no columns' }]);
  }
  return createProjectTask(userId, { ...data, columnId: firstColumn.id, priority: 'medium' });
}

export async function updateProjectTask(userId: string, taskId: string, input: unknown) {
  const current = await getTaskForUser(userId, taskId);
  const data = updateTaskSchema.parse(input);
  const targetBoardId = data.boardId ?? current.boardId;
  const targetColumnId = data.columnId ?? current.columnId;
  const targetParentTaskId = data.parentTaskId === undefined ? current.parentTaskId : data.parentTaskId;
  if (data.boardId) await assertBoardMember(userId, data.boardId);
  if (data.assigneeId) await assertAssignableMember(data.assigneeId, targetBoardId);
  if (data.boardId || data.columnId) {
    await getColumnForBoard(targetBoardId, targetColumnId);
    if (data.columnId !== current.columnId) {
      await assertColumnCapacity(targetColumnId, taskId);
    }
  }
  await assertParentTaskForBoard(targetParentTaskId, targetBoardId);
  await assertLabelsForBoard(data.labelIds, targetBoardId);
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx.update(schema.projectTasks)
      .set({
        boardId: targetBoardId,
        columnId: targetColumnId,
        parentTaskId: targetParentTaskId,
        assigneeId: data.assigneeId === undefined ? current.assigneeId : data.assigneeId,
        title: data.title ?? current.title,
        description: data.description === undefined ? current.description : data.description,
        priority: data.priority ?? current.priority,
        dueDate: data.dueDate === undefined ? current.dueDate : data.dueDate,
        archivedAt: data.archived === undefined ? current.archivedAt : data.archived ? now : null,
        updatedAt: now,
      })
      .where(eq(schema.projectTasks.id, taskId));

    if (data.labelIds !== undefined) {
      await tx.delete(schema.projectTaskLabelAssignments)
        .where(eq(schema.projectTaskLabelAssignments.taskId, taskId));
      if (data.labelIds.length > 0) {
        await tx.insert(schema.projectTaskLabelAssignments)
          .values(Array.from(new Set(data.labelIds)).map((labelId) => ({ taskId, labelId })))
          .onConflictDoNothing();
      }
    }

    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'task',
      entityId: taskId,
      type: 'updated',
      title: `Updated task: ${data.title ?? current.title}`,
      payload: { fromColumnId: current.columnId, toColumnId: data.columnId ?? current.columnId },
      createdAt: now,
    });
    if (data.assigneeId && data.assigneeId !== current.assigneeId) {
      await tx.insert(schema.notifications).values({
        id: uuidv4(),
        userId: data.assigneeId,
        type: 'project.task_assigned',
        title: `Task assigned: ${data.title ?? current.title}`,
        body: `You were assigned to ${data.title ?? current.title}.`,
        actionUrl: `/projects?task=${taskId}`,
        createdAt: now,
      });
    }
  });

  await publishBoardwoldEvent(data.boardId ?? current.boardId, {
    type: 'task.updated',
    taskId,
    title: data.title ?? current.title,
    createdAt: now,
  });

  return getTaskForUser(userId, taskId);
}

export async function addTaskComment(userId: string, taskId: string, input: unknown) {
  const task = await getTaskForUser(userId, taskId);
  const data = commentSchema.parse(input);
  const now = new Date().toISOString();
  const commentId = uuidv4();
  const mentionedUserIds = Array.from(new Set(data.mentions.filter((mention) => mention !== userId)));
  const mentionedMembers = mentionedUserIds.length > 0
    ? await db.select({
      userId: schema.projectBoardMembers.userId,
      email: schema.users.email,
    })
      .from(schema.projectBoardMembers)
      .innerJoin(schema.users, eq(schema.projectBoardMembers.userId, schema.users.id))
      .where(and(
        eq(schema.projectBoardMembers.boardId, task.boardId),
        inArray(schema.projectBoardMembers.userId, mentionedUserIds),
      ))
    : [];
  const [commenter] = await db.select({ name: schema.users.name })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  const commenterName = commenter?.name ?? 'A teammate';

  await db.transaction(async (tx) => {
    await tx.insert(schema.projectTaskComments).values({
      id: commentId,
      taskId,
      userId,
      body: data.body,
      mentions: data.mentions,
      createdAt: now,
    });
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'task',
      entityId: taskId,
      type: 'comment_added',
      title: `Commented on ${task.title}`,
      payload: { mentions: data.mentions },
      createdAt: now,
    });
    if (mentionedMembers.length > 0) {
      await tx.insert(schema.notifications).values(mentionedMembers.map((member) => ({
        id: uuidv4(),
        userId: member.userId,
        type: 'project.mention',
        title: `Mentioned on ${task.title}`,
        body: data.body,
        actionUrl: `/projects?task=${taskId}`,
        createdAt: now,
      })));
    }
  });

  await Promise.all(mentionedMembers.map(async (member) => {
    try {
      await sendEmail({
        to: member.email,
        ...mentionEmail(commenterName, `/projects?task=${taskId}`, data.body),
      });
    } catch (err) {
      logger.warn({ err, taskId, userId: member.userId }, 'Boardwold mention email failed');
    }
  }));

  await publishBoardwoldEvent(task.boardId, {
    type: 'task.comment_added',
    taskId,
    title: `Commented on ${task.title}`,
    createdAt: now,
  });

  return { id: commentId, ...data, createdAt: now };
}

export async function updateBoardSettings(userId: string, boardId: string, input: unknown) {
  const data = updateBoardSchema.parse(input);
  await assertBoardManager(userId, boardId);
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx.update(schema.projectBoards)
      .set({
        name: data.name,
        description: data.description,
        visibility: data.visibility,
        updatedAt: now,
      })
      .where(eq(schema.projectBoards.id, boardId));
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'project_board',
      entityId: boardId,
      type: 'settings_updated',
      title: 'Updated board settings',
      payload: data,
      createdAt: now,
    });
  });

  await publishBoardwoldEvent(boardId, {
    type: 'board.settings_updated',
    title: 'Updated board settings',
    createdAt: now,
  });

  return listProjectWorkspace(userId);
}

export async function updateColumnSettings(userId: string, boardId: string, columnId: string, input: unknown) {
  const data = updateColumnSchema.parse(input);
  await assertBoardManager(userId, boardId);
  const column = await getColumnForBoard(boardId, columnId);
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx.update(schema.projectBoardColumns)
      .set({ name: data.name, wipLimit: data.wipLimit })
      .where(eq(schema.projectBoardColumns.id, columnId));
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'project_board',
      entityId: boardId,
      type: 'column_updated',
      title: `Updated column: ${data.name ?? column.name}`,
      payload: { columnId, previousWipLimit: column.wipLimit, ...data },
      createdAt: now,
    });
  });

  await publishBoardwoldEvent(boardId, {
    type: 'board.column_updated',
    title: `Updated column: ${data.name ?? column.name}`,
    createdAt: now,
  });

  return listProjectWorkspace(userId);
}

export async function upsertBoardMember(userId: string, boardId: string, input: unknown) {
  const data = boardMemberSchema.parse(input);
  await assertBoardManager(userId, boardId);
  const [targetUser] = await db.select({
    id: schema.users.id,
    email: schema.users.email,
  })
    .from(schema.users)
    .where(and(eq(schema.users.email, data.email), isNull(schema.users.deletedAt)))
    .limit(1);
  if (!targetUser) {
    throw new ValidationError([{ field: 'email', message: 'A user with this email was not found' }]);
  }

  const now = new Date().toISOString();
  const [existingMember] = await db.select({ role: schema.projectBoardMembers.role })
    .from(schema.projectBoardMembers)
    .where(and(
      eq(schema.projectBoardMembers.boardId, boardId),
      eq(schema.projectBoardMembers.userId, targetUser.id),
    ))
    .limit(1);
  const effectiveRole = existingMember?.role === 'owner' ? 'owner' : data.role;

  await db.transaction(async (tx) => {
    if (existingMember?.role !== 'owner') {
      await tx.insert(schema.projectBoardMembers).values({
        boardId,
        userId: targetUser.id,
        role: data.role,
        createdAt: now,
      })
        .onConflictDoUpdate({
          target: [schema.projectBoardMembers.boardId, schema.projectBoardMembers.userId],
          set: { role: data.role },
        });
    }
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'project_board',
      entityId: boardId,
      type: 'member_updated',
      title: `Updated board member: ${targetUser.email}`,
      payload: { memberUserId: targetUser.id, role: effectiveRole },
      createdAt: now,
    });
    if (targetUser.id !== userId) {
      await tx.insert(schema.notifications).values({
        id: uuidv4(),
        userId: targetUser.id,
        type: 'project.member_added',
        title: 'Project board access updated',
        body: `Your role on a board is ${effectiveRole}.`,
        actionUrl: '/projects',
        createdAt: now,
      });
    }
  });

  await publishBoardwoldEvent(boardId, {
    type: 'board.member_updated',
    title: `Updated board member: ${targetUser.email}`,
    createdAt: now,
  });

  return listProjectWorkspace(userId);
}

export async function removeBoardMember(userId: string, boardId: string, memberUserId: string) {
  await assertBoardManager(userId, boardId);
  const [targetMember] = await db.select({ role: schema.projectBoardMembers.role })
    .from(schema.projectBoardMembers)
    .where(and(
      eq(schema.projectBoardMembers.boardId, boardId),
      eq(schema.projectBoardMembers.userId, memberUserId),
    ))
    .limit(1);
  if (!targetMember) throw new NotFoundError('Board member', memberUserId);
  if (targetMember.role === 'owner') {
    throw new ValidationError([{ field: 'memberUserId', message: 'Board owners cannot be removed' }]);
  }

  const now = new Date().toISOString();
  await db.transaction(async (tx) => {
    await tx.delete(schema.projectBoardMembers)
      .where(and(
        eq(schema.projectBoardMembers.boardId, boardId),
        eq(schema.projectBoardMembers.userId, memberUserId),
      ));
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'project_board',
      entityId: boardId,
      type: 'member_removed',
      title: 'Removed board member',
      payload: { memberUserId },
      createdAt: now,
    });
  });

  await publishBoardwoldEvent(boardId, {
    type: 'board.member_updated',
    title: 'Removed board member',
    createdAt: now,
  });

  return listProjectWorkspace(userId);
}

export async function addChecklistItem(userId: string, taskId: string, input: unknown) {
  const task = await getTaskForUser(userId, taskId);
  const data = checklistItemSchema.parse(input);
  const now = new Date().toISOString();
  const itemId = uuidv4();
  const [positionResult] = await db.select({ count: sql<number>`count(*)::int` })
    .from(schema.projectTaskChecklists)
    .where(eq(schema.projectTaskChecklists.taskId, taskId));

  await db.transaction(async (tx) => {
    await tx.insert(schema.projectTaskChecklists).values({
      id: itemId,
      taskId,
      label: data.label,
      done: false,
      position: positionResult?.count ?? 0,
    });
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'task',
      entityId: taskId,
      type: 'checklist_added',
      title: `Added checklist item to ${task.title}`,
      payload: { label: data.label },
      createdAt: now,
    });
  });

  await publishBoardwoldEvent(task.boardId, {
    type: 'task.checklist_added',
    taskId,
    title: `Added checklist item to ${task.title}`,
    createdAt: now,
  });

  return { id: itemId, taskId, label: data.label, done: false, position: positionResult?.count ?? 0 };
}

export async function updateChecklistItem(userId: string, taskId: string, itemId: string, input: unknown) {
  const task = await getTaskForUser(userId, taskId);
  const data = updateChecklistItemSchema.parse(input);
  const [item] = await db.select().from(schema.projectTaskChecklists)
    .where(and(eq(schema.projectTaskChecklists.id, itemId), eq(schema.projectTaskChecklists.taskId, taskId)))
    .limit(1);
  if (!item) throw new NotFoundError('Checklist item', itemId);
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    await tx.update(schema.projectTaskChecklists)
      .set({
        label: data.label,
        done: data.done,
      })
      .where(eq(schema.projectTaskChecklists.id, itemId));
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'task',
      entityId: taskId,
      type: 'checklist_updated',
      title: `Updated checklist item on ${task.title}`,
      payload: { itemId, ...data },
      createdAt: now,
    });
  });

  await publishBoardwoldEvent(task.boardId, {
    type: 'task.checklist_updated',
    taskId,
    title: `Updated checklist item on ${task.title}`,
    createdAt: now,
  });

  return { ...item, label: data.label ?? item.label, done: data.done ?? item.done };
}

export async function addTaskAttachment(userId: string, taskId: string, input: unknown) {
  const task = await getTaskForUser(userId, taskId);
  const data = attachmentSchema.parse(input);
  const uploadId = data.url.split('/')[3];
  const upload = uploadId ? await getUploadById(uploadId, userId) : null;
  if (!upload) throw new NotFoundError('Upload', uploadId ?? '');
  const now = new Date().toISOString();
  const attachmentId = uuidv4();

  await db.transaction(async (tx) => {
    await tx.insert(schema.projectTaskAttachments).values({
      id: attachmentId,
      taskId,
      filename: data.filename,
      url: data.url,
      size: data.size,
      createdAt: now,
    });
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'task',
      entityId: taskId,
      type: 'attachment_added',
      title: `Attached ${data.filename} to ${task.title}`,
      payload: { filename: data.filename, size: data.size },
      createdAt: now,
    });
  });

  await publishBoardwoldEvent(task.boardId, {
    type: 'task.attachment_added',
    taskId,
    title: `Attached ${data.filename} to ${task.title}`,
    createdAt: now,
  });

  return { id: attachmentId, taskId, ...data, createdAt: now };
}

/**
 * True when the upload is attached to a task on a board this person can open.
 * `addTaskAttachment` only accepts the uploader's own files, so nobody can gain
 * access to a file by attaching its link themselves.
 */
export async function canOpenTaskAttachment(userId: string, uploadId: string): Promise<boolean> {
  const rows = await db
    .select({ taskId: schema.projectTaskAttachments.taskId })
    .from(schema.projectTaskAttachments)
    .where(eq(schema.projectTaskAttachments.url, `/api/uploads/${uploadId}/download`));
  for (const row of rows) {
    const allowed = await getTaskForUser(userId, row.taskId).then(() => true, () => false);
    if (allowed) return true;
  }
  return false;
}

export async function deleteProjectTask(userId: string, taskId: string) {
  const task = await getTaskForUser(userId, taskId);
  if (!task.archivedAt) {
    throw new ValidationError([{ field: 'taskId', message: 'Archive a task before permanently deleting it' }]);
  }

  const now = new Date().toISOString();
  await db.transaction(async (tx) => {
    await tx.insert(schema.activities).values({
      id: uuidv4(),
      userId,
      entityType: 'task',
      entityId: taskId,
      type: 'deleted',
      title: `Deleted archived task: ${task.title}`,
      payload: { boardId: task.boardId },
      createdAt: now,
    });
    await tx.delete(schema.projectTasks).where(eq(schema.projectTasks.id, taskId));
  });

  await publishBoardwoldEvent(task.boardId, {
    type: 'task.deleted',
    taskId,
    title: `Deleted archived task: ${task.title}`,
    createdAt: now,
  });
}

export async function createDueSoonTaskNotifications(nowIso = new Date().toISOString()): Promise<{ created: number }> {
  const nowTime = new Date(nowIso).getTime();
  const cutoffIso = new Date(nowTime + 3 * 24 * 60 * 60 * 1000).toISOString();
  const candidates = await db.select({
    id: schema.projectTasks.id,
    title: schema.projectTasks.title,
    assigneeId: schema.projectTasks.assigneeId,
  })
    .from(schema.projectTasks)
    .innerJoin(schema.projectBoardMembers, and(
      eq(schema.projectTasks.boardId, schema.projectBoardMembers.boardId),
      eq(schema.projectTasks.assigneeId, schema.projectBoardMembers.userId),
    ))
    .where(and(
      isNull(schema.projectTasks.archivedAt),
      isNotNull(schema.projectTasks.assigneeId),
      sql`${schema.projectTasks.dueDate} >= ${nowIso}`,
      sql`${schema.projectTasks.dueDate} <= ${cutoffIso}`,
    ))
    .limit(100);

  if (candidates.length === 0) return { created: 0 };

  const actionUrls = candidates.map((task) => `/projects?task=${task.id}`);
  const existing = await db.select({
    userId: schema.notifications.userId,
    actionUrl: schema.notifications.actionUrl,
  })
    .from(schema.notifications)
    .where(and(
      eq(schema.notifications.type, 'project.task_due_soon'),
      inArray(schema.notifications.actionUrl, actionUrls),
    ));
  const existingKeys = new Set(existing.map((row) => `${row.userId}:${row.actionUrl}`));
  const now = new Date().toISOString();
  const notifications = candidates
    .filter((task) => task.assigneeId && !existingKeys.has(`${task.assigneeId}:/projects?task=${task.id}`))
    .map((task) => ({
      id: uuidv4(),
      userId: task.assigneeId!,
      type: 'project.task_due_soon',
      title: `Task due soon: ${task.title}`,
      body: `${task.title} is due within the next 3 days.`,
      actionUrl: `/projects?task=${task.id}`,
      createdAt: now,
    }));

  if (notifications.length > 0) {
    await db.insert(schema.notifications).values(notifications);
  }

  return { created: notifications.length };
}

export async function searchTasks(userId: string, query: string) {
  const q = `%${query.trim()}%`;
  if (query.trim().length < 2) return [];
  return db
    .select({
      id: schema.projectTasks.id,
      title: schema.projectTasks.title,
      priority: schema.projectTasks.priority,
      dueDate: schema.projectTasks.dueDate,
      boardName: schema.projectBoards.name,
    })
    .from(schema.projectTasks)
    .innerJoin(schema.projectBoards, eq(schema.projectTasks.boardId, schema.projectBoards.id))
    .innerJoin(schema.projectBoardMembers, eq(schema.projectBoards.id, schema.projectBoardMembers.boardId))
    .leftJoin(schema.users, eq(schema.projectTasks.assigneeId, schema.users.id))
    .where(and(
      eq(schema.projectBoardMembers.userId, userId),
      isNull(schema.projectTasks.archivedAt),
      or(
        sql`${schema.projectTasks.title} ilike ${q}`,
        sql`${schema.projectTasks.description} ilike ${q}`,
        sql`${schema.users.name} ilike ${q}`,
        sql`${schema.users.email} ilike ${q}`,
      ),
    ))
    .limit(20);
}
