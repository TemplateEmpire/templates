// @vitest-environment jsdom
/**
 * useDataTableQuery - Phase 4 B3 URL-sync tests.
 *
 * Asserts:
 *   1. Initial render reads filters from `window.location.search`.
 *   2. Calling `setFilter` writes the updated filter back to the URL.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, renderHook, act } from '@testing-library/react';
import { useDataTableQuery } from '@/components/data-table/useDataTableQuery';

const FILTER_KEYS = ['status', 'role'] as const;

describe('useDataTableQuery (Phase 4 B3 URL sync)', () => {
  beforeEach(() => {
    // jsdom defaults to about:blank; switch to a hostname so URLSearchParams
    // round-trips cleanly.
    window.history.replaceState(null, '', '/users?status=active&role=admin&page=2&sort=name:asc');
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState(null, '', '/');
  });

  it('reads initial filters + page + sort from the URL on mount', () => {
    const { result } = renderHook(() =>
      useDataTableQuery({ syncToUrl: true, filterKeys: FILTER_KEYS }),
    );
    expect(result.current.query.page).toBe(2);
    expect(result.current.query.sort).toEqual([{ column: 'name', direction: 'asc' }]);
    expect(result.current.query.filters).toEqual({ status: 'active', role: 'admin' });
  });

  it('setFilter writes the updated filter back to the URL and resets page to 1', () => {
    const { result } = renderHook(() =>
      useDataTableQuery({ syncToUrl: true, filterKeys: FILTER_KEYS }),
    );
    act(() => {
      result.current.setFilter('status', 'suspended');
    });
    expect(result.current.query.filters?.status).toBe('suspended');
    expect(result.current.query.page).toBe(1);
    const params = new URLSearchParams(window.location.search);
    expect(params.get('status')).toBe('suspended');
    // Untouched key remains.
    expect(params.get('role')).toBe('admin');
  });

  it('setFilter("", "") drops the key from the URL entirely', () => {
    const { result } = renderHook(() =>
      useDataTableQuery({ syncToUrl: true, filterKeys: FILTER_KEYS }),
    );
    act(() => {
      result.current.setFilter('status', '');
    });
    const params = new URLSearchParams(window.location.search);
    expect(params.has('status')).toBe(false);
  });
});

