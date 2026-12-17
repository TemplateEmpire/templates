'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Columns3,
  LayoutList,
  LayoutTemplate,
  MessageSquare,
  Paperclip,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  Table2,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';

import { toast } from 'sonner';

import { useAuth } from '@/hooks/use-auth';
import { ActivityTimeline } from '@/components/activity';
import { useEventStream } from '@/components/events/useEventStream';
import { cn } from '@/lib/utils';

type ViewMode = 'kanban' | 'list' | 'table';
type FilterMode = 'all' | 'overdue' | 'dueSoon' | 'urgent' | 'assigned' | 'hasComments';
type SortMode = 'board' | 'title' | 'dueDate' | 'priority' | 'activity';
type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';

interface WorkspaceTask {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  description: string | null;
  priority: string;
  dueDate: string | null;
  position?: number;
  updatedAt?: string;
  assigneeId?: string | null;
  assigneeName: string | null;
  columnSlug: string;
  dueState: 'upcoming' | 'soon' | 'overdue' | 'none';
  labels: { id: string; name: string; colorToken: string }[];
  checklist: { id: string; label: string; done: boolean }[];
  comments: { id: string; body: string; authorName: string | null; createdAt: string }[];
  attachments: { id: string; filename: string; url: string; size: number }[];
  subtasks: WorkspaceTask[];
}

interface BoardColumn {
  id: string;
  name: string;
  slug: string;
  wipLimit: number;
  isOverLimit: boolean;
  tasks: WorkspaceTask[];
}

interface Board {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  template: string;
  visibility: string;
  updatedAt: string;
  columns: BoardColumn[];
  archivedTasks: WorkspaceTask[];
  labels: { id: string; name: string; colorToken: string }[];
  members: { id: string; name: string; email: string; role: string }[];
}

interface WorkspaceResponse {
  boards: Board[];
}

interface BoardTemplate {
  id: string;
  name: string;
  description: string;
  columns: { name: string; wipLimit: number }[];
}

const viewOptions = [
  { id: 'kanban' as const, label: 'Board', icon: Columns3 },
  { id: 'list' as const, label: 'List', icon: LayoutList },
  { id: 'table' as const, label: 'Table', icon: Table2 },
];

const keyboardShortcuts = [
  { key: '/', label: 'Search' },
  { key: 'N', label: 'Add a task' },
  { key: '1', label: 'Board' },
  { key: '2', label: 'List' },
  { key: '3', label: 'Table' },
];

const filterOptions: { id: FilterMode; label: string }[] = [
  { id: 'all', label: 'All active tasks' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'dueSoon', label: 'Due soon' },
  { id: 'urgent', label: 'High and urgent' },
  { id: 'assigned', label: 'Assigned' },
  { id: 'hasComments', label: 'With comments' },
];

const sortOptions: { id: SortMode; label: string }[] = [
  { id: 'board', label: 'Board order' },
  { id: 'title', label: 'Title, A to Z' },
  { id: 'dueDate', label: 'Due date' },
  { id: 'priority', label: 'Priority' },
  { id: 'activity', label: 'Recent activity' },
];

const WORKSPACE_BROADCAST_CHANNEL = 'boardwold-workspace';
const WORKSPACE_UPDATED_EVENT = 'boardwold.workspace.updated';

function formatDate(value: string | null) {
  if (!value) return 'No due date';
  // Due dates are whole days stored in UTC, so they read the same everywhere.
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(value));
}

function dateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : '';
}

function flattenTasks(tasks: WorkspaceTask[]): WorkspaceTask[] {
  return tasks.flatMap((task) => [task, ...flattenTasks(task.subtasks)]);
}

function findTask(workspace: WorkspaceResponse | null, taskId: string) {
  return workspace?.boards
    .flatMap((board) => board.columns)
    .flatMap((column) => flattenTasks(column.tasks))
    .find((task) => task.id === taskId) ?? null;
}

function extractMentionIds(body: string, members: Board['members']) {
  const mentionedHandles = new Set<string>();
  const mentionPattern = /(^|[\s([{"'`])@([a-zA-Z0-9._@-]+)/g;
  let match: RegExpExecArray | null;
  while ((match = mentionPattern.exec(body)) !== null) {
    mentionedHandles.add(match[2]!.toLowerCase());
  }

  return members
    .filter((member) => {
      const tokens = [member.id, member.email, member.name]
        .filter(Boolean)
        .map((token) => token.toLowerCase().trim().replace(/\s+/g, '-'));
      return tokens.some((token) => mentionedHandles.has(token));
    })
    .map((member) => member.id);
}

function taskMatchesFilter(task: WorkspaceTask, filter: FilterMode): boolean {
  switch (filter) {
    case 'overdue':
      return task.dueState === 'overdue';
    case 'dueSoon':
      return task.dueState === 'soon';
    case 'urgent':
      return task.priority === 'urgent' || task.priority === 'high';
    case 'assigned':
      return task.assigneeName !== null;
    case 'hasComments':
      return task.comments.length > 0;
    case 'all':
    default:
      return true;
  }
}

function sortTasks(tasks: WorkspaceTask[], sort: SortMode): WorkspaceTask[] {
  const priorityRank = new Map([
    ['urgent', 0],
    ['high', 1],
    ['medium', 2],
    ['low', 3],
  ]);

  return [...tasks].sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title);
    if (sort === 'dueDate') {
      const aTime = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
      const bTime = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
      return aTime - bTime;
    }
    if (sort === 'priority') {
      return (priorityRank.get(a.priority) ?? 99) - (priorityRank.get(b.priority) ?? 99);
    }
    if (sort === 'activity') {
      const aTime = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const bTime = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return bTime - aTime;
    }
    return (a.position ?? 0) - (b.position ?? 0);
  });
}

function TaskCard({
  task,
  onDragStart,
  onSelect,
}: {
  task: WorkspaceTask;
  onDragStart: (task: WorkspaceTask) => void;
  onSelect: (task: WorkspaceTask) => void;
}) {
  const done = task.checklist.filter((item) => item.done).length;
  return (
    <button
      type="button"
      draggable
      onDragStart={() => onDragStart(task)}
      onClick={() => onSelect(task)}
      className="w-full rounded-lg border border-border bg-card p-3 text-left shadow-sm transition hover:border-accent/50 hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold leading-5 text-foreground">{task.title}</p>
        <span className={cn(
          'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase',
          task.priority === 'urgent' ? 'bg-destructive/15 text-destructive' : 'bg-accent/15 text-accent',
        )}>
          {task.priority}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {task.labels.map((label) => (
          <span key={label.id} className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
            {label.name}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span className={cn(task.dueState === 'overdue' && 'text-destructive', task.dueState === 'soon' && 'text-accent')}>
          {formatDate(task.dueDate)}
        </span>
        {task.checklist.length > 0 && <span>{done} of {task.checklist.length} done</span>}
      </div>
      {task.subtasks.length > 0 && (
        <p className="mt-2 text-xs font-medium text-accent">
          {task.subtasks.length} {task.subtasks.length === 1 ? 'subtask' : 'subtasks'}
        </p>
      )}
    </button>
  );
}

function TaskEditForm({
  members,
  onUpdateTask,
  task,
}: {
  members: Board['members'];
  onUpdateTask: (taskId: string, payload: {
    title: string;
    description: string | null;
    priority: string;
    assigneeId: string | null;
    dueDate: string | null;
  }) => Promise<void>;
  task: WorkspaceTask;
}) {
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description ?? '');
  const [editPriority, setEditPriority] = useState<ProjectPriority>(task.priority as ProjectPriority);
  const [editAssigneeId, setEditAssigneeId] = useState(task.assigneeId ?? '');
  const [editDueDate, setEditDueDate] = useState(dateInputValue(task.dueDate));

  return (
    <form
      className="mt-5 space-y-3 rounded-md border border-border bg-muted/30 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        const title = editTitle.trim();
        if (title.length < 2) return;
        void onUpdateTask(task.id, {
          title,
          description: editDescription.trim() || null,
          priority: editPriority,
          assigneeId: editAssigneeId || null,
          dueDate: editDueDate ? new Date(`${editDueDate}T00:00:00.000Z`).toISOString() : null,
        });
      }}
    >
      <label className="block text-sm font-medium text-foreground">
        Task title
        <input
          value={editTitle}
          onChange={(event) => setEditTitle(event.target.value)}
          className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
        />
      </label>
      <label className="block text-sm font-medium text-foreground">
        Task description
        <textarea
          value={editDescription}
          onChange={(event) => setEditDescription(event.target.value)}
          className="mt-2 min-h-20 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
        />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-sm font-medium text-foreground">
          Task priority
          <select
            value={editPriority}
            onChange={(event) => setEditPriority(event.target.value as ProjectPriority)}
            className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-foreground">
          Task assignee
          <select
            value={editAssigneeId}
            onChange={(event) => setEditAssigneeId(event.target.value)}
            className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm font-medium text-foreground">
        Task due date
        <input
          type="date"
          value={editDueDate}
          onChange={(event) => setEditDueDate(event.target.value)}
          className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
        />
      </label>
      <button type="submit" className="rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
        Save task
      </button>
    </form>
  );
}

function TaskDetail({
  onAddAttachment,
  onAddChecklist,
  onAddComment,
  onAddSubtask,
  columns,
  members,
  onArchive,
  onMove,
  onToggleChecklist,
  onUpdateTask,
  task,
}: {
  onAddAttachment: (taskId: string, file: File) => Promise<void>;
  onAddChecklist: (taskId: string, label: string) => Promise<void>;
  onAddComment: (taskId: string, body: string, mentions: string[]) => Promise<void>;
  onAddSubtask: (task: WorkspaceTask, title: string) => Promise<void>;
  columns: BoardColumn[];
  members: Board['members'];
  onArchive: (task: WorkspaceTask) => void;
  onMove: (taskId: string, columnId: string) => Promise<void>;
  onToggleChecklist: (taskId: string, itemId: string, done: boolean) => Promise<void>;
  onUpdateTask: (taskId: string, payload: {
    title: string;
    description: string | null;
    priority: string;
    assigneeId: string | null;
    dueDate: string | null;
  }) => Promise<void>;
  task: WorkspaceTask | null;
}) {
  const [checklistLabel, setChecklistLabel] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [commentBody, setCommentBody] = useState('');
  const [subtaskTitle, setSubtaskTitle] = useState('');

  if (!task) {
    return (
      <aside className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground lg:sticky lg:top-6">
        Choose a task to see its comments, checklist, files and history here.
      </aside>
    );
  }
  return (
    <aside className="rounded-lg border border-border bg-card p-5 lg:sticky lg:top-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Task detail</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-normal text-foreground">{task.title}</h2>
        </div>
        <button
          type="button"
          onClick={() => onArchive(task)}
          className="rounded-md border border-border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Archive task"
        >
          <Archive className="size-4" />
        </button>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{task.description ?? 'No description yet.'}</p>
      <TaskEditForm key={task.id} members={members} onUpdateTask={onUpdateTask} task={task} />
      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-md bg-muted p-3">
          <dt className="text-xs text-muted-foreground">Assignee</dt>
          <dd className="mt-1 font-medium text-foreground">{task.assigneeName ?? 'Unassigned'}</dd>
        </div>
        <div className="rounded-md bg-muted p-3">
          <dt className="text-xs text-muted-foreground">Due</dt>
          <dd className="mt-1 font-medium text-foreground">{formatDate(task.dueDate)}</dd>
        </div>
      </dl>
      <label className="mt-5 block text-sm font-medium text-foreground">
        Status
        <select
          value={task.columnId}
          onChange={(event) => void onMove(task.id, event.target.value)}
          className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>{column.name}</option>
          ))}
        </select>
      </label>
      <div className="mt-5 space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <LayoutList className="size-4 text-accent" />
          Subtasks
        </h3>
        {task.subtasks.map((subtask) => (
          <div key={subtask.id} className="rounded-md border border-border px-3 py-2">
            <p className="text-sm font-medium text-foreground">{subtask.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {subtask.assigneeName ?? 'Unassigned'}, {formatDate(subtask.dueDate)}
            </p>
          </div>
        ))}
        {task.subtasks.length === 0 && <p className="text-sm text-muted-foreground">No subtasks yet.</p>}
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const title = subtaskTitle.trim();
            if (title.length < 2) return;
            setSubtaskTitle('');
            void onAddSubtask(task, title);
          }}
        >
          <input
            value={subtaskTitle}
            onChange={(event) => setSubtaskTitle(event.target.value)}
            className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            placeholder="Add subtask"
            aria-label="New subtask"
          />
          <button type="submit" className="rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
            Add
          </button>
        </form>
      </div>
      <div className="mt-5 space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CheckCircle2 className="size-4 text-accent" />
          Checklist
        </h3>
        {task.checklist.map((item) => (
          <label key={item.id} className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={item.done}
              onChange={(event) => void onToggleChecklist(task.id, item.id, event.target.checked)}
              className="size-4 rounded border-border accent-primary"
            />
            <span className={cn(item.done && 'line-through')}>{item.label}</span>
          </label>
        ))}
        {task.checklist.length === 0 && <p className="text-sm text-muted-foreground">No checklist items yet.</p>}
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const label = checklistLabel.trim();
            if (label.length < 2) return;
            setChecklistLabel('');
            void onAddChecklist(task.id, label);
          }}
        >
          <input
            value={checklistLabel}
            onChange={(event) => setChecklistLabel(event.target.value)}
            className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            placeholder="Add checklist item"
            aria-label="New checklist item"
          />
          <button type="submit" className="rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
            Add
          </button>
        </form>
      </div>
      <div className="mt-5 space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <MessageSquare className="size-4 text-accent" />
          Comments
        </h3>
        {task.comments.slice(0, 3).map((comment) => (
          <p key={comment.id} className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{comment.authorName ?? 'Team'}:</span> {comment.body}
          </p>
        ))}
        {task.comments.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            const body = commentBody.trim();
            if (body.length < 2) return;
            const mentions = extractMentionIds(body, members);
            setCommentBody('');
            void onAddComment(task.id, body, mentions);
          }}
        >
          <label className="block text-sm font-medium text-foreground">
            Add comment
            <textarea
              value={commentBody}
              onChange={(event) => setCommentBody(event.target.value)}
              className="mt-2 min-h-20 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
              placeholder="Use @ and a name to tell someone, for example @sam-lee"
            />
          </label>
          <button type="submit" className="rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
            Post comment
          </button>
        </form>
      </div>
      <div className="mt-5 space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Paperclip className="size-4 text-accent" />
          Attachments
        </h3>
        {task.attachments.map((file) => (
          <a key={file.id} href={file.url} className="block rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
            {file.filename}
          </a>
        ))}
        {task.attachments.length === 0 && <p className="text-sm text-muted-foreground">No attachments yet.</p>}
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!attachmentFile) return;
            const file = attachmentFile;
            setAttachmentFile(null);
            void onAddAttachment(task.id, file);
          }}
        >
          <label className="block text-sm font-medium text-foreground">
            Attachment file
            <input
              type="file"
              onChange={(event) => setAttachmentFile(event.target.files?.[0] ?? null)}
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </label>
          <button type="submit" className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
            <Upload className="size-4" />
            Upload attachment
          </button>
        </form>
      </div>
      <div className="mt-5 space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <LayoutList className="size-4 text-accent" />
          Activity
        </h3>
        <ActivityTimeline
          entityType="task"
          entityId={task.id}
          limit={8}
          className="rounded-md border border-border bg-muted/20 p-3"
        />
      </div>
    </aside>
  );
}

export function ProjectWorkspace() {
  const { fetchWithAuth, isLoading } = useAuth();
  const [workspace, setWorkspace] = useState<WorkspaceResponse | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [activeBoardId, setActiveBoardId] = useState<string>('');
  const [view, setView] = useState<ViewMode>('kanban');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [labelFilterId, setLabelFilterId] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('board');
  const [selectedTask, setSelectedTask] = useState<WorkspaceTask | null>(null);
  const [quickTitle, setQuickTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<'member' | 'admin'>('member');
  const [templates, setTemplates] = useState<BoardTemplate[]>([]);
  const [templateNames, setTemplateNames] = useState<Record<string, string>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const quickAddInputRef = useRef<HTMLInputElement>(null);
  const broadcastRef = useRef<BroadcastChannel | null>(null);

  /** Sends a change and tells the user if it did not save. */
  const send = useCallback(async (url: string, init: RequestInit): Promise<Response> => {
    try {
      const response = await fetchWithAuth(url, init);
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: { message?: string; details?: { message: string }[] };
        } | null;
        toast.error(payload?.error?.details?.[0]?.message ?? payload?.error?.message ?? 'That change was not saved. Please try again.');
      }
      return response;
    } catch {
      toast.error('Could not reach the server. Please try again.');
      return Response.error();
    }
  }, [fetchWithAuth]);

  const loadWorkspace = useCallback(async () => {
    const response = await fetchWithAuth('/api/boardwold/workspace').catch(() => null);
    if (!response?.ok) {
      setLoadFailed(true);
      return null;
    }
    setLoadFailed(false);
    const json = (await response.json()) as { data: WorkspaceResponse };
    setWorkspace(json.data);
    setActiveBoardId((current) => current || json.data.boards[0]?.id || '');
    // Keep the open task in step with changes made by other people.
    setSelectedTask((current) =>
      current ? findTask(json.data, current.id) : json.data.boards[0]?.columns[0]?.tasks[0] ?? null);
    return json.data;
  }, [fetchWithAuth]);

  const loadTemplates = useCallback(async () => {
    const response = await fetchWithAuth('/api/boardwold/templates');
    if (!response.ok) return;
    const json = (await response.json()) as { data: { templates: BoardTemplate[] } };
    setTemplates(json.data.templates);
  }, [fetchWithAuth]);

  const broadcastWorkspaceUpdate = useCallback(() => {
    broadcastRef.current?.postMessage({ type: WORKSPACE_UPDATED_EVENT });
  }, []);

  useEventStream({
    url: '/api/boardwold/workspace/stream',
    enabled: !isLoading,
    onEvent: () => {
      void loadWorkspace();
    },
  });

  useEffect(() => {
    if (isLoading) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial authenticated fetch resolves asynchronously and then hydrates the workspace state.
    void loadWorkspace();
    void loadTemplates();
  }, [isLoading, loadTemplates, loadWorkspace]);

  useEffect(() => {
    if (typeof globalThis.BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(WORKSPACE_BROADCAST_CHANNEL);
    broadcastRef.current = channel;
    channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type === WORKSPACE_UPDATED_EVENT) {
        void loadWorkspace();
      }
    };

    return () => {
      broadcastRef.current = null;
      channel.close();
    };
  }, [loadWorkspace]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const isTyping = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT' || target?.isContentEditable;
      if (isTyping) return;

      if (event.key === '/') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        quickAddInputRef.current?.focus();
      } else if (event.key === '1') {
        setView('kanban');
      } else if (event.key === '2') {
        setView('list');
      } else if (event.key === '3') {
        setView('table');
      } else if (event.key === 'Escape') {
        setSelectedTask(null);
      }
    }

    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  const activeBoard = useMemo(
    () => workspace?.boards.find((board) => board.id === activeBoardId) ?? workspace?.boards[0],
    [activeBoardId, workspace],
  );
  const allTasks = useMemo(() => activeBoard?.columns.flatMap((column) => flattenTasks(column.tasks)) ?? [], [activeBoard]);
  const topLevelTasks = useMemo(() => activeBoard?.columns.flatMap((column) => column.tasks) ?? [], [activeBoard]);
  const searchedTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = (task: WorkspaceTask) => !query || [
        task.title,
        task.description,
        task.assigneeName,
        task.priority,
        task.columnSlug,
        ...task.labels.map((label) => label.name),
        ...task.subtasks.map((subtask) => subtask.title),
      ].filter(Boolean).some((value) => value?.toLowerCase().includes(query));
    return topLevelTasks.filter((task) =>
      matchesSearch(task)
      && taskMatchesFilter(task, filterMode)
      && (!labelFilterId || task.labels.some((label) => label.id === labelFilterId)));
  }, [filterMode, labelFilterId, searchQuery, topLevelTasks]);
  const visibleTaskIds = useMemo(() => new Set(searchedTasks.map((task) => task.id)), [searchedTasks]);
  const visibleColumns = useMemo(() => activeBoard?.columns.map((column) => ({
    ...column,
    tasks: sortTasks(column.tasks.filter((task) => visibleTaskIds.has(task.id)), sortMode),
  })) ?? [], [activeBoard, sortMode, visibleTaskIds]);
  const visibleTasks = useMemo(() => sortTasks(searchedTasks, sortMode), [searchedTasks, sortMode]);

  async function quickAdd() {
    if (!activeBoard || quickTitle.trim().length < 2) return;
    const response = await send('/api/boardwold/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'quick', boardId: activeBoard.id, title: quickTitle }),
    });
    if (response.ok) {
      setQuickTitle('');
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function archiveTask(task: WorkspaceTask) {
    const response = await send(`/api/boardwold/tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: true }),
    });
    if (response.ok) {
      setSelectedTask(null);
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function moveTask(taskId: string, columnId: string) {
    const currentTask = allTasks.find((task) => task.id === taskId);
    setDraggedTaskId(null);
    if (!currentTask || currentTask.columnId === columnId) return;
    const response = await send(`/api/boardwold/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columnId }),
    });
    if (response.ok) {
      const fresh = await loadWorkspace();
      const movedTask = fresh?.boards
        .flatMap((board) => board.columns)
        .flatMap((column) => flattenTasks(column.tasks))
        .find((task) => task.id === taskId);
      if (movedTask) setSelectedTask(movedTask);
      broadcastWorkspaceUpdate();
    }
  }

  async function updateTask(taskId: string, payload: {
    title: string;
    description: string | null;
    priority: string;
    assigneeId: string | null;
    dueDate: string | null;
  }) {
    const response = await send(`/api/boardwold/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (response.ok) await refreshTask(taskId);
  }

  async function refreshTask(taskId: string) {
    const fresh = await loadWorkspace();
    const updated = findTask(fresh ?? workspace, taskId);
    if (updated) setSelectedTask(updated);
    broadcastWorkspaceUpdate();
  }

  async function addChecklist(taskId: string, label: string) {
    const response = await send(`/api/boardwold/tasks/${taskId}/checklist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    });
    if (response.ok) await refreshTask(taskId);
  }

  async function toggleChecklist(taskId: string, itemId: string, done: boolean) {
    const response = await send(`/api/boardwold/tasks/${taskId}/checklist/${itemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done }),
    });
    if (response.ok) await refreshTask(taskId);
  }

  async function addComment(taskId: string, body: string, mentions: string[]) {
    const response = await send(`/api/boardwold/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body, mentions }),
    });
    if (response.ok) await refreshTask(taskId);
  }

  async function addAttachment(taskId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const uploadResponse = await send('/api/uploads', {
      method: 'POST',
      body: formData,
    });
    if (!uploadResponse.ok) return;
    const uploadJson = (await uploadResponse.json()) as {
      data: { filename: string; url: string; downloadUrl: string; size: number };
    };
    const upload = uploadJson.data;
    const attachmentUrl = upload.downloadUrl;
    const response = await send(`/api/boardwold/tasks/${taskId}/attachments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: upload.filename,
        url: attachmentUrl,
        size: upload.size,
      }),
    });
    if (response.ok) await refreshTask(taskId);
  }

  async function addSubtask(task: WorkspaceTask, title: string) {
    const response = await send('/api/boardwold/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        boardId: task.boardId,
        columnId: task.columnId,
        parentTaskId: task.id,
        title,
        priority: 'medium',
      }),
    });
    if (response.ok) await refreshTask(task.id);
  }

  async function updateBoardVisibility(visibility: string) {
    if (!activeBoard) return;
    const response = await send(`/api/boardwold/boards/${activeBoard.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visibility }),
    });
    if (response.ok) {
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function saveBoardSettings(name: string, description: string) {
    if (!activeBoard) return;
    if (name.trim().length < 2) return;
    const response = await send(`/api/boardwold/boards/${activeBoard.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
      }),
    });
    if (response.ok) {
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function createBoardFromTemplate(template: BoardTemplate) {
    const response = await send('/api/boardwold/templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: template.id,
        name: templateNames[template.id]?.trim() || template.name,
      }),
    });
    if (!response.ok) return;
    const json = (await response.json()) as { data: { boardId: string; workspace: WorkspaceResponse } };
    setWorkspace(json.data.workspace);
    setActiveBoardId(json.data.boardId);
    const board = json.data.workspace.boards.find((item) => item.id === json.data.boardId);
    setSelectedTask(board?.columns[0]?.tasks[0] ?? null);
    setTemplateNames((current) => ({ ...current, [template.id]: '' }));
    broadcastWorkspaceUpdate();
  }

  async function restoreTask(task: WorkspaceTask) {
    const response = await send(`/api/boardwold/tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: false }),
    });
    if (response.ok) {
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function deleteArchivedTask(task: WorkspaceTask) {
    if (!confirm(`Delete "${task.title}" for good? This cannot be undone.`)) return;
    const response = await send(`/api/boardwold/tasks/${task.id}`, { method: 'DELETE' });
    if (response.ok) {
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function upsertMember(email: string, role: 'member' | 'admin') {
    if (!activeBoard || email.trim().length < 3) return;
    const response = await send(`/api/boardwold/boards/${activeBoard.id}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), role }),
    });
    if (response.ok) {
      setMemberEmail('');
      setMemberRole('member');
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function removeMember(memberUserId: string) {
    if (!activeBoard || !confirm('Remove this person from the board?')) return;
    const response = await send(`/api/boardwold/boards/${activeBoard.id}/members/${memberUserId}`, {
      method: 'DELETE',
    });
    if (response.ok) {
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  async function updateColumnLimit(columnId: string, wipLimit: number) {
    if (!activeBoard) return;
    const response = await send(`/api/boardwold/boards/${activeBoard.id}/columns/${columnId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wipLimit }),
    });
    if (response.ok) {
      await loadWorkspace();
      broadcastWorkspaceUpdate();
    }
  }

  if (loadFailed && workspace === null) {
    return (
      <div role="alert" className="rounded-lg border border-border bg-card p-8 text-sm text-muted-foreground">
        <p>Your boards could not be loaded.</p>
        <button type="button" onClick={() => void loadWorkspace()} className="mt-4 rounded-md border border-border px-3 py-2 text-foreground hover:bg-muted">
          Try again
        </button>
      </div>
    );
  }

  if (isLoading || workspace === null) {
    return <div className="rounded-lg border border-border bg-card p-8 text-sm text-muted-foreground">Loading your boards...</div>;
  }

  const templatePicker = templates.length > 0 && (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <LayoutTemplate className="size-5 text-accent" />
        <h2 className="text-sm font-semibold text-foreground">Start a new board</h2>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {templates.map((template) => (
          <div key={template.id} className="rounded-md border border-border bg-muted/30 p-3">
            <p className="text-sm font-semibold text-foreground">{template.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
            <p className="mt-3 text-xs text-muted-foreground">
              {template.columns.map((column) => column.name).join(' / ')}
            </p>
            <form
              className="mt-3 flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void createBoardFromTemplate(template);
              }}
            >
              <input
                aria-label={`Name for ${template.name} board`}
                value={templateNames[template.id] ?? ''}
                onChange={(event) => setTemplateNames((current) => ({ ...current, [template.id]: event.target.value }))}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                placeholder={`${template.name} name`}
              />
              <button type="submit" className="rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
                Use template
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );

  if (!activeBoard) {
    return (
      <div className="space-y-5">
        <h1 className="font-display text-3xl font-semibold text-foreground">Your first board</h1>
        <p className="text-sm text-muted-foreground">Pick a template below to start. You can rename everything later.</p>
        {templatePicker}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{activeBoard.visibility === 'private' ? 'Private board' : 'Team board'}</p>
          <h1 className="font-display text-3xl font-semibold tracking-normal text-foreground">{activeBoard.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{activeBoard.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Board"
            value={activeBoard.id}
            onChange={(event) => setActiveBoardId(event.target.value)}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            {workspace?.boards.map((board) => <option key={board.id} value={board.id}>{board.name}</option>)}
          </select>
          <select
            value={activeBoard.visibility}
            onChange={(event) => void updateBoardVisibility(event.target.value)}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            aria-label="Board visibility"
          >
            <option value="team">Everyone on the team</option>
            <option value="private">Board members only</option>
          </select>
          {viewOptions.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              aria-pressed={view === id}
              className={cn('inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm', view === id ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted-foreground hover:bg-muted')}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          <div className="grid gap-3 rounded-lg border border-border bg-card p-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_180px_180px_180px]">
            <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-background px-3">
              <Search className="size-4 text-muted-foreground" />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="h-10 flex-1 bg-transparent text-sm"
                placeholder="Search tasks"
                aria-label="Search tasks"
              />
            </div>
            <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-background px-3">
              <Plus className="size-4 text-accent" />
              <input
                ref={quickAddInputRef}
                value={quickTitle}
                onChange={(event) => setQuickTitle(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') void quickAdd(); }}
                className="h-10 flex-1 bg-transparent text-sm"
                placeholder="Add a task and press Enter"
                aria-label="Add a task"
              />
            </div>
            <select
              aria-label="Filter tasks"
              value={filterMode}
              onChange={(event) => setFilterMode(event.target.value as FilterMode)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              {filterOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
            <select
              aria-label="Sort tasks"
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              {sortOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
            <select
              aria-label="Filter by label"
              value={labelFilterId}
              onChange={(event) => setLabelFilterId(event.target.value)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">All labels</option>
              {activeBoard.labels.map((label) => (
                <option key={label.id} value={label.id}>{label.name}</option>
              ))}
            </select>
          </div>
          {view === 'kanban' && (
            <div className="grid gap-3 xl:grid-cols-4">
              {visibleColumns.map((column) => (
                <div
                  key={column.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (draggedTaskId) void moveTask(draggedTaskId, column.id);
                  }}
                  className="rounded-lg border border-border bg-muted/30 p-3"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-foreground">{column.name}</h2>
                    <label className="flex items-center gap-1 rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
                      {column.tasks.length} of
                      <select
                        value={column.wipLimit}
                        onChange={(event) => void updateColumnLimit(column.id, Number(event.target.value))}
                        className={cn('bg-transparent text-xs', column.isOverLimit && 'text-accent')}
                        aria-label={`Task limit for ${column.name}`}
                      >
                        {[3, 4, 5, 6, 8, 10, 12, 20].map((limit) => (
                          <option key={limit} value={limit}>{limit}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="space-y-3">
                    {column.tasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onDragStart={(draggedTask) => setDraggedTaskId(draggedTask.id)}
                        onSelect={setSelectedTask}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {view === 'list' && (
            <div className="space-y-2">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDragStart={(draggedTask) => setDraggedTaskId(draggedTask.id)}
                  onSelect={setSelectedTask}
                />
              ))}
            </div>
          )}

          {view === 'table' && (
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <tr><th className="p-3">Task</th><th className="p-3">Status</th><th className="p-3">Assignee</th><th className="p-3">Priority</th><th className="p-3">Due</th><th className="p-3">Comments</th></tr>
                </thead>
                <tbody>
                  {visibleTasks.map((task) => (
                    <tr key={task.id} className="border-t border-border hover:bg-muted/50">
                      <td className="p-3 font-medium text-foreground">
                        <button type="button" onClick={() => setSelectedTask(task)} className="text-left hover:underline">{task.title}</button>
                      </td>
                      <td className="p-3 text-muted-foreground">{activeBoard.columns.find((column) => column.id === task.columnId)?.name}</td>
                      <td className="p-3 text-muted-foreground">{task.assigneeName ?? 'Unassigned'}</td>
                      <td className="p-3 capitalize text-muted-foreground">{task.priority}</td>
                      <td className="p-3 text-muted-foreground">{formatDate(task.dueDate)}</td>
                      <td className="p-3 text-muted-foreground">{task.comments.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeBoard.archivedTasks.length > 0 && (
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <Archive className="size-4 text-accent" />
                <h2 className="text-sm font-semibold text-foreground">Archived tasks</h2>
              </div>
              <div className="mt-3 space-y-2">
                {activeBoard.archivedTasks.map((task) => (
                  <div key={task.id} className="flex flex-wrap items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
                    <span className="min-w-0 flex-1 text-foreground">{task.title}</span>
                    <button
                      type="button"
                      onClick={() => void restoreTask(task)}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <RotateCcw className="size-3.5" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteArchivedTask(task)}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <details className="group rounded-lg border border-border bg-card">
            <summary className="flex cursor-pointer items-center gap-2 p-4 text-sm font-semibold text-foreground">
              <Settings2 className="size-4 text-accent" />
              Board settings, members and shortcuts
            </summary>
            <div className="space-y-4 border-t border-border p-4">
              <div className="rounded-lg border border-border bg-card p-3">
                <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Keyboard shortcuts</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {keyboardShortcuts.map((shortcut) => (
                    <span key={shortcut.key} className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground">
                      <kbd className="font-mono text-foreground">{shortcut.key}</kbd>
                      {shortcut.label}
                    </span>
                  ))}
                </div>
              </div>
    
              <form
                key={`${activeBoard.id}:${activeBoard.updatedAt}`}
                className="grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_1.4fr_auto]"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  void saveBoardSettings(String(form.get('name') ?? ''), String(form.get('description') ?? ''));
                }}
              >
                <label className="block text-sm font-medium text-foreground">
                  Board name
                  <input
                    name="name"
                    defaultValue={activeBoard.name}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                  />
                </label>
                <label className="block text-sm font-medium text-foreground">
                  Board description
                  <input
                    name="description"
                    defaultValue={activeBoard.description ?? ''}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                  />
                </label>
                <button type="submit" className="self-end rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
                  Save board
                </button>
              </form>
    
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <UserPlus className="size-4 text-accent" />
                  <h2 className="text-sm font-semibold text-foreground">Board members</h2>
                </div>
                <div className="mt-3 space-y-2">
                  {activeBoard.members.map((member) => (
                    <div key={member.id} className="flex flex-wrap items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
                      <span className="min-w-0 flex-1 text-foreground">{member.name} <span className="text-muted-foreground">({member.email})</span></span>
                      <select
                        aria-label={`Role for ${member.email}`}
                        value={member.role}
                        disabled={member.role === 'owner'}
                        onChange={(event) => void upsertMember(member.email, event.target.value as 'member' | 'admin')}
                        className="rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground disabled:opacity-60"
                      >
                        {member.role === 'owner' && <option value="owner">Owner</option>}
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>
                      <button
                        type="button"
                        disabled={member.role === 'owner'}
                        onClick={() => void removeMember(member.id)}
                        className="rounded-md border border-border px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label={`Remove ${member.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <form
                  className="mt-3 flex flex-col gap-2 md:flex-row"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void upsertMember(memberEmail, memberRole);
                  }}
                >
                  <input
                    value={memberEmail}
                    onChange={(event) => setMemberEmail(event.target.value)}
                    className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                    placeholder="name@example.com"
                aria-label="Email of the person to add"
                  />
                  <select
                    aria-label="Role for the new member"
                    value={memberRole}
                    onChange={(event) => setMemberRole(event.target.value as 'member' | 'admin')}
                    className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button type="submit" className="rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-muted">
                    Add member
                  </button>
                </form>
              </div>
            </div>
          </details>
        </section>

        <TaskDetail
          columns={activeBoard.columns}
          members={activeBoard.members}
          task={selectedTask}
          onAddAttachment={addAttachment}
          onAddChecklist={addChecklist}
          onAddComment={addComment}
          onAddSubtask={addSubtask}
          onArchive={archiveTask}
          onMove={moveTask}
          onToggleChecklist={toggleChecklist}
          onUpdateTask={updateTask}
        />
      </div>

      {templatePicker}
    </div>
  );
}
