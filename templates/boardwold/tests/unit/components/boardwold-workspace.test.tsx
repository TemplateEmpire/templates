// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ProjectWorkspace } from '@/components/boardwold/project-workspace';

const fetchWithAuth = vi.fn();
const eventSources: MockEventSource[] = [];

class MockEventSource {
  url: string;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onopen: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  closed = false;

  constructor(url: string) {
    this.url = url;
    eventSources.push(this);
  }

  close() {
    this.closed = true;
  }

  emit(data: unknown) {
    this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(data) }));
  }
}

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    fetchWithAuth,
    isLoading: false,
  }),
}));

function okResponse(data: unknown) {
  return Promise.resolve({
    ok: true,
    json: async () => ({ data }),
  } as Response);
}

const workspace = {
  boards: [
    {
      id: 'board-1',
      name: 'Launch sprint',
      slug: 'launch-sprint',
      description: 'Coordinate the release.',
      template: 'sprint',
      visibility: 'team',
      labels: [],
      members: [
        { id: 'owner-1', name: 'Owner', email: 'owner@example.com', role: 'owner' },
        { id: 'member-1', name: 'Member', email: 'member@example.com', role: 'member' },
        { id: 'support-1', name: 'Member Support', email: 'member-support@example.com', role: 'member' },
      ],
      archivedTasks: [],
      columns: [
        {
          id: 'todo',
          name: 'Todo',
          slug: 'todo',
          wipLimit: 5,
          isOverLimit: false,
          tasks: [
            {
              id: 'task-1',
              boardId: 'board-1',
              columnId: 'todo',
              title: 'Ship release',
              description: 'Coordinate final launch work.',
              priority: 'high',
              dueDate: null,
              assigneeName: 'Owner',
              columnSlug: 'todo',
              dueState: 'none',
              labels: [],
              checklist: [],
              comments: [],
              attachments: [],
              subtasks: [
                {
                  id: 'task-2',
                  boardId: 'board-1',
                  columnId: 'todo',
                  title: 'Write deployment checklist',
                  description: null,
                  priority: 'medium',
                  dueDate: null,
                  assigneeName: 'Owner',
                  columnSlug: 'todo',
                  dueState: 'none',
                  labels: [],
                  checklist: [],
                  comments: [],
                  attachments: [],
                  subtasks: [],
                },
              ],
            },
            {
              id: 'task-3',
              boardId: 'board-1',
              columnId: 'todo',
              title: 'Fix overdue blocker',
              description: 'Escalate release blocker.',
              priority: 'urgent',
              dueDate: '2026-01-01T00:00:00.000Z',
              assigneeName: 'Member',
              columnSlug: 'todo',
              dueState: 'overdue',
              labels: [],
              checklist: [],
              comments: [],
              attachments: [],
              subtasks: [],
            },
          ],
        },
      ],
    },
  ],
};

describe('<ProjectWorkspace>', () => {
  beforeEach(() => {
    eventSources.length = 0;
    (globalThis as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;
    fetchWithAuth.mockImplementation((url: string) => {
      if (url === '/api/boardwold/workspace') return okResponse(workspace);
      if (url === '/api/boardwold/templates') return okResponse({ templates: [] });
      if (url === '/api/uploads') {
        return okResponse({
          filename: 'release-notes.md',
          url: '/api/uploads/file/release-notes.md',
          downloadUrl: '/api/uploads/11111111-1111-4111-8111-111111111111/download',
          size: 13,
        });
      }
      return okResponse({});
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    eventSources.length = 0;
    delete (globalThis as unknown as { EventSource?: typeof MockEventSource }).EventSource;
  });

  it('renders subtask affordances and keyboard shortcuts for project workflows', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Ship release/i }));

    expect(screen.getByText('1 subtask')).toBeInTheDocument();
    expect(screen.getByText('Write deployment checklist')).toBeInTheDocument();
    expect(screen.getByText('Keyboard shortcuts')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'n' });
    expect(screen.getByPlaceholderText('Add a task and press Enter')).toHaveFocus();

    fireEvent.keyDown(document, { key: '2' });
    expect(screen.getByRole('button', { name: 'List' })).toHaveClass('border-accent');
  });

  it('filters and sorts workspace tasks in list mode', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    fireEvent.change(screen.getByLabelText('Sort tasks'), { target: { value: 'title' } });

    const fix = screen.getByRole('button', { name: /Fix overdue blocker/i });
    const ship = screen.getByRole('button', { name: /Ship release/i });
    expect(fix.compareDocumentPosition(ship) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Filter tasks'), { target: { value: 'overdue' } });

    expect(screen.getByRole('button', { name: /Fix overdue blocker/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ship release/i })).not.toBeInTheDocument();
  });

  it('subscribes to realtime workspace events and reloads when project work changes', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());

    const streamSource = eventSources.find(
      (source) => source.url === '/api/boardwold/workspace/stream' && !source.closed,
    );
    expect(streamSource).toBeDefined();
    const initialLoads = fetchWithAuth.mock.calls.filter(([url]) => url === '/api/boardwold/workspace').length;

    streamSource!.emit({ type: 'task.updated', boardId: 'board-1', taskId: 'task-1' });

    await waitFor(() => {
      const workspaceLoads = fetchWithAuth.mock.calls.filter(([url]) => url === '/api/boardwold/workspace');
      expect(workspaceLoads.length).toBeGreaterThan(initialLoads);
    });
  });

  it('posts task comments with board-member mentions from the side pane', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Ship release/i }));
    fireEvent.change(screen.getByLabelText(/add comment/i), {
      target: { value: '@Member can you review this?' },
    });
    fireEvent.click(screen.getByRole('button', { name: /post comment/i }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/boardwold/tasks/task-1/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          body: '@Member can you review this?',
          mentions: ['member-1'],
        }),
      });
    });
  });

  it('only extracts exact mention handles from task comments', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Ship release/i }));
    fireEvent.change(screen.getByLabelText(/add comment/i), {
      target: { value: 'Please contact someone@member.com before launch.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /post comment/i }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/boardwold/tasks/task-1/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          body: 'Please contact someone@member.com before launch.',
          mentions: [],
        }),
      });
    });
  });

  it('does not offer owner as an editable role for non-owner board members', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());

    const memberRole = screen.getByLabelText('Role for member@example.com') as HTMLSelectElement;
    const ownerRole = screen.getByLabelText('Role for owner@example.com') as HTMLSelectElement;

    expect(ownerRole).toBeDisabled();
    expect(Array.from(memberRole.options).map((option) => option.value)).toEqual(['admin', 'member']);
  });

  it('saves task field edits from the side pane', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Ship release/i }));
    fireEvent.change(screen.getByLabelText(/task title/i), {
      target: { value: 'Ship release candidate' },
    });
    fireEvent.change(screen.getByLabelText(/task priority/i), {
      target: { value: 'urgent' },
    });
    fireEvent.change(screen.getByLabelText(/task assignee/i), {
      target: { value: 'member-1' },
    });
    fireEvent.change(screen.getByLabelText(/task due date/i), {
      target: { value: '2026-05-20' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save task/i }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/boardwold/tasks/task-1', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Ship release candidate',
          description: 'Coordinate final launch work.',
          priority: 'urgent',
          assigneeId: 'member-1',
          dueDate: '2026-05-20T00:00:00.000Z',
        }),
      });
    });
  });

  it('uploads task attachment files before linking them to the task', async () => {
    render(<ProjectWorkspace />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Launch sprint' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Ship release/i }));

    const file = new File(['release notes'], 'release-notes.md', { type: 'text/markdown' });
    fireEvent.change(screen.getByLabelText(/attachment file/i), {
      target: { files: [file] },
    });
    fireEvent.click(screen.getByRole('button', { name: /upload attachment/i }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/uploads', expect.objectContaining({
        method: 'POST',
        body: expect.any(FormData),
      }));
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/boardwold/tasks/task-1/attachments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: 'release-notes.md',
          url: '/api/uploads/11111111-1111-4111-8111-111111111111/download',
          size: 13,
        }),
      });
    });
  });
});
