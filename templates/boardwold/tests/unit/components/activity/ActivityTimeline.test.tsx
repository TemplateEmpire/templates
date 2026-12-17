// @vitest-environment jsdom
/**
 * Phase 3.7 — ActivityTimeline component tests.
 *
 * Stubs the global `fetch` for the REST initial-load and "load more" calls,
 * and installs a controllable mock `EventSource` (mirroring the
 * useEventStream test setup) so we can drive live SSE events deterministically.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, waitFor, fireEvent, cleanup } from '@testing-library/react';
import { ActivityTimeline } from '@/components/activity/ActivityTimeline';
import { setMemoryAccessToken } from '@/hooks/use-auth';
import type { ActivityRecord } from '@/services/activity.service';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

interface MockEventSourceInstance {
  url: string;
  readyState: number;
  onopen: ((this: EventSource, ev: Event) => void) | null;
  onmessage: ((this: EventSource, ev: MessageEvent) => void) | null;
  onerror: ((this: EventSource, ev: Event) => void) | null;
  close: () => void;
  __triggerMessage: (data: string) => void;
  __triggerOpen: () => void;
  __closed: boolean;
}

const sseInstances: MockEventSourceInstance[] = [];

class MockEventSource implements MockEventSourceInstance {
  url: string;
  readyState = 0;
  onopen: ((this: EventSource, ev: Event) => void) | null = null;
  onmessage: ((this: EventSource, ev: MessageEvent) => void) | null = null;
  onerror: ((this: EventSource, ev: Event) => void) | null = null;
  __closed = false;

  constructor(url: string) {
    this.url = url;
    sseInstances.push(this);
  }
  close() {
    this.__closed = true;
    this.readyState = 2;
  }
  __triggerOpen() {
    this.readyState = 1;
    this.onopen?.call(this as unknown as EventSource, new Event('open'));
  }
  __triggerMessage(data: string) {
    this.onmessage?.call(
      this as unknown as EventSource,
      new MessageEvent('message', { data }),
    );
  }
}

function makeActivity(overrides: Partial<ActivityRecord> = {}): ActivityRecord {
  return {
    id: overrides.id ?? `act-${Math.random().toString(36).slice(2)}`,
    userId: 'user-1',
    userName: 'Alice',
    entityType: 'project',
    entityId: 'p-1',
    type: 'created',
    title: null,
    payload: null,
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    ...overrides,
  };
}

function fetchOk(body: unknown) {
  return Promise.resolve({
    ok: true,
    status: 200,
    json: async () => body,
  } as unknown as Response);
}

beforeEach(() => {
  sseInstances.length = 0;
  setMemoryAccessToken('test-access-token');
  vi.stubGlobal('EventSource', MockEventSource);
});

afterEach(() => {
  cleanup();
  setMemoryAccessToken(null);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  sseInstances.length = 0;
});

describe('ActivityTimeline', () => {
  it('fetches the initial timeline and renders one row per activity', async () => {
    const fetchMock = vi.fn().mockImplementation(() =>
      fetchOk({
        items: [
          makeActivity({ id: 'a1', type: 'created', createdAt: new Date().toISOString() }),
          makeActivity({ id: 'a2', type: 'updated', payload: { field: 'name', from: 'Old', to: 'New' } }),
        ],
        hasMore: false,
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<ActivityTimeline entityType="project" entityId="p-1" liveUpdates={false} />);

    await waitFor(() => expect(screen.queryByText(/Loading activity/i)).toBeNull());
    expect(screen.getByText(/created this project/i)).toBeInTheDocument();
    expect(screen.getByText(/updated name from Old to New/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('uses the per-type renderer when supplied', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        fetchOk({
          items: [makeActivity({ id: 'a1', type: 'call_logged', payload: { duration: 12 } })],
          hasMore: false,
        }),
      ),
    );

    render(
      <ActivityTimeline
        entityType="contact"
        entityId="c-1"
        liveUpdates={false}
        renderers={{
          call_logged: (a) => (
            <span data-testid="custom">
              CALL with {a.userName} for {(a.payload?.duration as number) ?? 0}m
            </span>
          ),
        }}
      />,
    );

    await waitFor(() => expect(screen.queryByText(/Loading activity/i)).toBeNull());
    expect(screen.getByTestId('custom')).toHaveTextContent('CALL with Alice for 12m');
  });

  it('groups by day with Today / Yesterday labels', async () => {
    // Use the real "now" mid-day so the 24h-back timestamp lands unambiguously
    // on the previous local-calendar day regardless of timezone.
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        fetchOk({
          items: [
            makeActivity({ id: 't', createdAt: now.toISOString() }),
            makeActivity({ id: 'y', createdAt: yesterday.toISOString() }),
          ],
          hasMore: false,
        }),
      ),
    );

    render(<ActivityTimeline entityType="project" entityId="p-1" liveUpdates={false} />);
    await waitFor(() => expect(screen.queryByText(/Loading activity/i)).toBeNull());
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Yesterday' })).toBeInTheDocument();
  });

  it('appends a live SSE event to the top and de-dupes by id', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        fetchOk({
          items: [makeActivity({ id: 'existing', title: 'existing-title' })],
          hasMore: false,
        }),
      ),
    );

    render(<ActivityTimeline entityType="project" entityId="p-1" />);
    await waitFor(() => expect(screen.queryByText(/Loading activity/i)).toBeNull());
    expect(sseInstances.length).toBe(1);

    const live = makeActivity({ id: 'live-1', title: 'live-title' });
    act(() => {
      sseInstances[0]!.__triggerMessage(JSON.stringify(live));
    });
    expect(screen.getByText('live-title')).toBeInTheDocument();

    // Re-deliver same id — should NOT produce a duplicate row.
    act(() => {
      sseInstances[0]!.__triggerMessage(JSON.stringify(live));
    });
    expect(screen.getAllByText('live-title')).toHaveLength(1);
  });

  it('renders empty state when there are no activities', async () => {
    vi.stubGlobal('fetch', vi.fn(() => fetchOk({ items: [], hasMore: false })));
    render(<ActivityTimeline entityType="project" entityId="p-1" liveUpdates={false} />);
    await waitFor(() => expect(screen.getByText(/No activity yet/i)).toBeInTheDocument());
  });

  it('Load more fetches the next cursor page', async () => {
    const first = [
      makeActivity({ id: 'a1', createdAt: '2026-04-25T10:00:00.000Z', title: 'first-page' }),
    ];
    const second = [
      makeActivity({ id: 'a2', createdAt: '2026-04-24T10:00:00.000Z', title: 'second-page' }),
    ];

    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => fetchOk({ items: first, hasMore: true }))
      .mockImplementationOnce(() => fetchOk({ items: second, hasMore: false }));
    vi.stubGlobal('fetch', fetchMock);

    render(<ActivityTimeline entityType="project" entityId="p-1" liveUpdates={false} />);
    await waitFor(() => expect(screen.getByText('first-page')).toBeInTheDocument());

    const button = screen.getByRole('button', { name: /Load more/i });
    fireEvent.click(button);

    await waitFor(() => expect(screen.getByText('second-page')).toBeInTheDocument());

    // Second call must use the oldest createdAt as the `before` cursor.
    const secondCallUrl = fetchMock.mock.calls[1]![0] as string;
    expect(secondCallUrl).toContain('before=');
    expect(secondCallUrl).toContain(encodeURIComponent('2026-04-25T10:00:00.000Z'));
  });

  it('shows an error state when the initial fetch fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 500,
          json: async () => ({ error: { message: 'boom' } }),
        } as unknown as Response),
      ),
    );

    render(<ActivityTimeline entityType="project" entityId="p-1" liveUpdates={false} />);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('boom'));
  });
});
