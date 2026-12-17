// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { NotificationBell } from '@/components/layout/notification-bell';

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

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    fetchWithAuth,
    isAuthenticated: true,
  }),
}));

function okResponse(data: unknown) {
  return Promise.resolve({
    ok: true,
    json: async () => ({ data }),
  } as Response);
}

describe('<NotificationBell>', () => {
  beforeEach(() => {
    eventSources.length = 0;
    fetchWithAuth.mockImplementation((url: string) => {
      if (url === '/api/notifications?limit=5') {
        return okResponse({
          items: [
            {
              id: 'n1',
              type: 'social_follow',
              title: 'Alice followed you',
              body: null,
              readAt: null,
              createdAt: new Date().toISOString(),
            },
          ],
          unreadCount: 1,
        });
      }
      return okResponse({});
    });
    (globalThis as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    eventSources.length = 0;
    delete (globalThis as unknown as { EventSource?: typeof MockEventSource }).EventSource;
  });

  it('subscribes to realtime notifications and prepends incoming items', async () => {
    render(<NotificationBell />);

    await waitFor(() => expect(fetchWithAuth).toHaveBeenCalledWith('/api/notifications?limit=5'));
    expect(eventSources).toHaveLength(1);
    expect(eventSources[0]!.url).toBe('/api/notifications/stream');

    eventSources[0]!.emit({
      id: 'n2',
      type: 'social_like',
      title: 'Bob liked your post',
      body: 'Launch notes',
      actionUrl: '/posts/post-1',
      readAt: null,
      createdAt: new Date().toISOString(),
    });

    fireEvent.click(screen.getByLabelText(/^Notifications/));

    expect(screen.getByText('Bob liked your post')).toBeInTheDocument();
    expect(screen.getByText('Alice followed you')).toBeInTheDocument();
    expect(screen.getByText('2 unread')).toBeInTheDocument();
  });
});
