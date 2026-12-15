// @vitest-environment jsdom
/**
 * ActionBreakdown - Phase 4 B6 component tests.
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

import { ActionBreakdown } from '@/components/dashboard/action-breakdown';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('<ActionBreakdown>', () => {
  it('renders bars for each row with action label and count', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          rows: [
            { action: 'user.login', count: 42 },
            { action: 'data.exported', count: 12 },
            { action: 'other', count: 3 },
          ],
          total: 57,
        },
      }),
    });

    render(<ActionBreakdown days={7} />);
    await waitFor(() => {
      expect(screen.getByTestId('action-breakdown')).toBeInTheDocument();
    });
    expect(screen.getByText('user.login')).toBeInTheDocument();
    expect(screen.getByText('data.exported')).toBeInTheDocument();
    expect(screen.getByText('other')).toBeInTheDocument();
    // The user.login row links to a filtered audit log
    const link = screen.getByLabelText(/Filter audit log by user.login/);
    expect(link).toHaveAttribute('href', '/audit-log?actions=user.login');
  });

  it('renders empty state when no rows are returned', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { rows: [], total: 0 } }),
    });
    render(<ActionBreakdown days={7} />);
    await waitFor(() => {
      expect(screen.getByTestId('action-breakdown-empty')).toBeInTheDocument();
    });
  });
});

