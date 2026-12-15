// @vitest-environment jsdom
/**
 * RecentActivity - Phase 4 B6 component tests.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const fetchWithAuth = vi.fn();
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ fetchWithAuth, isAuthenticated: true, isLoading: false, logout: vi.fn() }),
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [k: string]: unknown }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { RecentActivity } from '@/components/dashboard/recent-activity';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('<RecentActivity>', () => {
  it('renders rows with actor name, action, and time-ago', async () => {
    const isoNow = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          items: [
            {
              id: '1', userId: 'u1', userName: 'Alice', userEmail: 'a@example.com',
              action: 'user.login', entityType: 'user', entityId: 'u1', createdAt: isoNow,
            },
          ],
        },
      }),
    });

    render(<RecentActivity limit={10} />);
    await waitFor(() => {
      expect(screen.getByTestId('recent-activity')).toBeInTheDocument();
    });
    expect(screen.getByText('user.login')).toBeInTheDocument();
    expect(screen.getByText(/Alice/)).toBeInTheDocument();
    // ~5 minutes ago -> "5m"
    expect(screen.getByText(/5m/)).toBeInTheDocument();
  });

  it('renders empty state when no rows', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { items: [] } }),
    });
    render(<RecentActivity limit={10} />);
    await waitFor(() => {
      expect(screen.getByTestId('recent-activity-empty')).toBeInTheDocument();
    });
  });

  it('renders error state on fetch failure', async () => {
    fetchWithAuth.mockResolvedValue({ ok: false, json: async () => ({}) });
    render(<RecentActivity limit={10} />);
    await waitFor(() => {
      expect(screen.getByTestId('recent-activity-error')).toBeInTheDocument();
    });
  });
});

