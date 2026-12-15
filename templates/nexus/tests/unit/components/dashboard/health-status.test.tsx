// @vitest-environment jsdom
/**
 * HealthStatus - Phase 4 B6 component tests.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const fetchWithAuth = vi.fn();
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ fetchWithAuth, isAuthenticated: true, isLoading: false, logout: vi.fn() }),
}));

import { HealthStatus } from '@/components/dashboard/health-status';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('<HealthStatus>', () => {
  it('renders one row per check with latency labels', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          checks: [
            { key: 'database', label: 'Database', status: 'ok', latencyMs: 12, detail: 'PostgreSQL' },
            { key: 'email', label: 'Email service', status: 'not_configured', latencyMs: null, detail: 'SMTP_HOST not set' },
            { key: 'storage', label: 'File storage', status: 'ok', latencyMs: 4, detail: 'local: ./uploads' },
          ],
          overall: 'ok',
          checkedAt: '2026-04-27T10:00:00.000Z',
        },
      }),
    });

    render(<HealthStatus />);
    await waitFor(() => {
      expect(screen.getByTestId('health-status')).toBeInTheDocument();
    });
    expect(screen.getByTestId('health-check-database')).toBeInTheDocument();
    expect(screen.getByTestId('health-check-email')).toBeInTheDocument();
    expect(screen.getByTestId('health-check-storage')).toBeInTheDocument();
    // not_configured renders "n/c", not the latency
    expect(screen.getByTestId('health-check-email')).toHaveTextContent('n/c');
    // ok rows render latency in ms
    expect(screen.getByTestId('health-check-database')).toHaveTextContent('12ms');
  });

  it('renders error state when the probe endpoint fails', async () => {
    fetchWithAuth.mockResolvedValue({ ok: false, json: async () => ({}) });
    render(<HealthStatus />);
    await waitFor(() => {
      expect(screen.getByTestId('health-status-error')).toBeInTheDocument();
    });
  });
});

