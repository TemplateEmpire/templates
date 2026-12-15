// @vitest-environment jsdom
/**
 * SystemMetrics - Phase 4 B6 component tests.
 *
 * Verifies loading skeleton, error state, and rendered tile content
 * (formatted value + delta label) given a stubbed `useAuth` fetch.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const fetchWithAuth = vi.fn();

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ fetchWithAuth, isAuthenticated: true, isLoading: false, logout: vi.fn() }),
}));

import { SystemMetrics } from '@/components/dashboard/system-metrics';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('<SystemMetrics>', () => {
  it('shows a skeleton while loading', async () => {
    fetchWithAuth.mockImplementation(() => new Promise(() => {})); // never resolves
    render(<SystemMetrics />);
    expect(screen.getByTestId('system-metrics-loading')).toBeInTheDocument();
  });

  it('renders 4 KPI tiles with formatted values and deltas', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          metrics: [
            { key: 'total_users', label: 'Total users', value: 1247, formatted: '1,247', delta: 12, deltaLabel: '+12 this week', direction: 'up' },
            { key: 'active_sessions', label: 'Active sessions', value: 3, formatted: '3', delta: null, deltaLabel: null, direction: null },
            { key: 'audit_events_24h', label: 'Audit events (24h)', value: 89, formatted: '89', delta: -5, deltaLabel: '-5 vs prior 24h', direction: 'down' },
            { key: 'storage_used', label: 'Storage used', value: 3072, formatted: '3.0 KB', delta: null, deltaLabel: null, direction: null },
          ],
        },
      }),
    });

    render(<SystemMetrics />);
    await waitFor(() => {
      expect(screen.getByTestId('system-metrics')).toBeInTheDocument();
    });
    expect(screen.getByText('1,247')).toBeInTheDocument();
    expect(screen.getByText('+12 this week')).toBeInTheDocument();
    expect(screen.getByText('-5 vs prior 24h')).toBeInTheDocument();
    expect(screen.getByText('3.0 KB')).toBeInTheDocument();
  });

  it('renders an error state when the fetch fails', async () => {
    fetchWithAuth.mockResolvedValue({ ok: false, json: async () => ({}) });
    render(<SystemMetrics />);
    await waitFor(() => {
      expect(screen.getByTestId('system-metrics-error')).toBeInTheDocument();
    });
  });
});

