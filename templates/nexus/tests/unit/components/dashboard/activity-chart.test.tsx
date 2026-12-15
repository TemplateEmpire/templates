// @vitest-environment jsdom
/**
 * ActivityChart - Phase 4 B6 component tests.
 *
 * Recharts dimensions don't compute under jsdom (ResponsiveContainer needs
 * real layout), so we cover the loading / error / all-zero branches -
 * which are decidable from props alone - and let Playwright cover the
 * visual chart render.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const fetchWithAuth = vi.fn();
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ fetchWithAuth, isAuthenticated: true, isLoading: false, logout: vi.fn() }),
}));

import { ActivityChart } from '@/components/dashboard/activity-chart';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('<ActivityChart>', () => {
  it('shows skeleton while loading', () => {
    fetchWithAuth.mockImplementation(() => new Promise(() => {}));
    render(<ActivityChart days={30} />);
    expect(screen.getByTestId('activity-chart-loading')).toBeInTheDocument();
  });

  it('shows error state when fetch fails', async () => {
    fetchWithAuth.mockResolvedValue({ ok: false, json: async () => ({}) });
    render(<ActivityChart days={30} />);
    await waitFor(() => {
      expect(screen.getByTestId('activity-chart-error')).toBeInTheDocument();
    });
  });

  it('shows empty state when every bucket is zero', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          buckets: [
            { date: '2026-04-26', byCategory: { user: 0, data: 0, auth: 0, ops: 0, other: 0 }, total: 0 },
            { date: '2026-04-27', byCategory: { user: 0, data: 0, auth: 0, ops: 0, other: 0 }, total: 0 },
          ],
          activeCategories: [],
        },
      }),
    });
    render(<ActivityChart days={30} />);
    await waitFor(() => {
      expect(screen.getByTestId('activity-chart-empty')).toBeInTheDocument();
    });
  });
});

