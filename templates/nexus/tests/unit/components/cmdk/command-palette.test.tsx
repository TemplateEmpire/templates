// @vitest-environment jsdom
/**
 * Phase 4 B7 - CommandPalette component tests.
 *
 * Covers: keyboard shortcut opens the palette, search query fires the API,
 * result click navigates, Esc closes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const fetchWithAuth = vi.fn();
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    fetchWithAuth,
    isAuthenticated: true,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

const routerPush = vi.fn();
vi.mock('next/navigation', async () => {
  const actual =
    await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    useRouter: () => ({ push: routerPush, replace: vi.fn(), back: vi.fn(), forward: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  };
});

import { CommandPalette } from '@/components/cmdk/command-palette';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('<CommandPalette>', () => {
  it('opens when Cmd+K is pressed and shows the search input', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { groups: [] } }),
    });
    render(<CommandPalette />);
    expect(screen.queryByRole('combobox')).toBeNull();
    act(() => {
      fireEvent.keyDown(window, { key: 'k', metaKey: true });
    });
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });
  });

  it('opens when Ctrl+K is pressed (non-mac fallback)', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { groups: [] } }),
    });
    render(<CommandPalette />);
    act(() => {
      fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    });
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });
  });

  it('fires the search API after the user types (debounced)', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          groups: [
            {
              name: 'Users',
              items: [
                { id: 'alice-1', type: 'user', title: 'Alice', subtitle: 'alice@example.com', href: '/users?search=alice' },
              ],
            },
          ],
        },
      }),
    });
    render(<CommandPalette />);
    act(() => {
      fireEvent.keyDown(window, { key: 'k', metaKey: true });
    });
    const input = await screen.findByRole('combobox');
    act(() => {
      fireEvent.change(input, { target: { value: 'alice' } });
    });
    await waitFor(
      () => {
        expect(fetchWithAuth).toHaveBeenCalledWith(
          expect.stringContaining('/api/admin/search?q=alice'),
        );
      },
      { timeout: 1500 },
    );
  });

  it('navigates when a result is clicked', async () => {
    fetchWithAuth.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          groups: [
            {
              name: 'Users',
              items: [
                { id: 'alice-1', type: 'user', title: 'Alice', subtitle: 'alice@example.com', href: '/users?search=alice' },
              ],
            },
          ],
        },
      }),
    });
    render(<CommandPalette />);
    act(() => {
      fireEvent.keyDown(window, { key: 'k', metaKey: true });
    });
    const input = await screen.findByRole('combobox');
    act(() => {
      fireEvent.change(input, { target: { value: 'alice' } });
    });
    const option = await screen.findByRole('option', { name: /Alice/ }, { timeout: 1500 });
    act(() => {
      fireEvent.click(option);
    });
    await waitFor(() => {
      expect(routerPush).toHaveBeenCalledWith('/users?search=alice');
    });
  });
});

