'use client';

import * as React from 'react';
import {
  DEFAULT_PAGE_SIZE,
  type DataTableQuery,
  type SortDirection,
  type SortSpec,
} from '@/lib/data-table/types';

export interface UseDataTableQueryOptions {
  initial?: Partial<DataTableQuery>;
  /**
   * When `true`, the hook reads/writes URL search params on the current
   * window. Off by default because Next.js App Router consumers must wrap
   * the parent in a `<Suspense>` boundary when reading search params at
   * render time. Phase 4 admin pages opt in.
   */
  syncToUrl?: boolean;
  /**
   * Phase 4 B3 — declares which filter keys this consumer round-trips to
   * the URL. Each key appears as `?<key>=<value>` when its value is non-
   * empty. Other URL params are left untouched so a future page can layer
   * its own params on the same URL without collision.
   *
   * Example: `filterKeys: ['status', 'role', 'createdFrom', 'createdTo']`
   */
  filterKeys?: readonly string[];
}

export interface UseDataTableQueryResult {
  query: DataTableQuery;
  setQuery: (next: DataTableQuery) => void;
  setPage: (page: number) => void;
  setSort: (sort: SortSpec[]) => void;
  setSearch: (search: string) => void;
  /** Phase 4 B3 — replace the entire `filters` map. Resets page to 1. */
  setFilters: (filters: Record<string, string>) => void;
  /** Phase 4 B3 — patch a single filter key. Empty string clears it. */
  setFilter: (key: string, value: string) => void;
}

const DEFAULT_QUERY: DataTableQuery = {
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  sort: [],
  search: '',
  filters: {},
};

function parseSortParam(raw: string | null): SortSpec[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((segment) => {
      const [column, direction] = segment.split(':');
      if (!column) return null;
      const dir: SortDirection = direction === 'desc' ? 'desc' : 'asc';
      return { column, direction: dir };
    })
    .filter((spec): spec is SortSpec => spec !== null);
}

function serialiseSort(sort: SortSpec[] | undefined): string {
  if (!sort || sort.length === 0) return '';
  return sort.map((s) => `${s.column}:${s.direction}`).join(',');
}

function readQueryFromUrl(
  initial: DataTableQuery,
  filterKeys: readonly string[],
): DataTableQuery {
  if (typeof window === 'undefined') return initial;
  const params = new URLSearchParams(window.location.search);
  const pageRaw = params.get('page');
  const pageSizeRaw = params.get('pageSize');
  const page = pageRaw ? Math.max(1, parseInt(pageRaw, 10) || initial.page) : initial.page;
  const pageSize = pageSizeRaw
    ? Math.max(1, parseInt(pageSizeRaw, 10) || initial.pageSize)
    : initial.pageSize;
  const sortParam = params.get('sort');
  const sort = sortParam === null ? initial.sort ?? [] : parseSortParam(sortParam);
  const search = params.get('search') ?? initial.search ?? '';
  const filters: Record<string, string> = {};
  for (const key of filterKeys) {
    const v = params.get(key);
    if (v !== null && v !== '') filters[key] = v;
  }
  return { page, pageSize, sort, search, filters };
}

function writeQueryToUrl(
  query: DataTableQuery,
  filterKeys: readonly string[],
): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  const sortStr = serialiseSort(query.sort);
  if (sortStr) params.set('sort', sortStr);
  else params.delete('sort');
  if (query.search) params.set('search', query.search);
  else params.delete('search');
  // Filters: round-trip declared keys only. Omitted/empty values clear the param.
  const filters = query.filters ?? {};
  for (const key of filterKeys) {
    const v = filters[key];
    if (v && v.length > 0) params.set(key, v);
    else params.delete(key);
  }
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', next);
}

/**
 * React hook that owns the current `DataTableQuery` state.
 *
 * URL sync is opt-in (`syncToUrl: true`). When enabled, the hook reads the
 * initial query from `?page=...&sort=name:asc,age:desc&search=...` and
 * mirrors all subsequent changes back to the URL via `replaceState`. Phase 4
 * B3 adds filter round-tripping for explicitly-declared `filterKeys`.
 *
 * Phase 4 admin pages will typically wrap their consumer in a Next.js
 * `<Suspense>` boundary; the hook itself does NOT call `useSearchParams`
 * to avoid forcing that boundary on every consumer.
 */
export function useDataTableQuery(options: UseDataTableQueryOptions = {}): UseDataTableQueryResult {
  const { initial, syncToUrl = false, filterKeys } = options;

  // Snapshot the filter keys once on first render via lazy useState. Consumers
  // typically pass a literal `as const` array, but even a fresh array each
  // render is safe — we only read this snapshot inside callbacks, never as a
  // ref.current peek.
  const [snapshotFilterKeys] = React.useState<readonly string[]>(() => filterKeys ?? []);

  const [snapshotInitial] = React.useState<DataTableQuery>(() => ({
    ...DEFAULT_QUERY,
    ...initial,
    filters: { ...(initial?.filters ?? {}) },
  }));

  const [query, setQueryState] = React.useState<DataTableQuery>(() =>
    syncToUrl ? readQueryFromUrl(snapshotInitial, snapshotFilterKeys) : snapshotInitial,
  );

  const setQuery = React.useCallback(
    (next: DataTableQuery) => {
      setQueryState(next);
      if (syncToUrl) writeQueryToUrl(next, snapshotFilterKeys);
    },
    [syncToUrl, snapshotFilterKeys],
  );

  const setPage = React.useCallback(
    (page: number) => {
      setQueryState((prev) => {
        const next = { ...prev, page };
        if (syncToUrl) writeQueryToUrl(next, snapshotFilterKeys);
        return next;
      });
    },
    [syncToUrl, snapshotFilterKeys],
  );

  const setSort = React.useCallback(
    (sort: SortSpec[]) => {
      setQueryState((prev) => {
        const next = { ...prev, sort, page: 1 };
        if (syncToUrl) writeQueryToUrl(next, snapshotFilterKeys);
        return next;
      });
    },
    [syncToUrl, snapshotFilterKeys],
  );

  const setSearch = React.useCallback(
    (search: string) => {
      setQueryState((prev) => {
        const next = { ...prev, search, page: 1 };
        if (syncToUrl) writeQueryToUrl(next, snapshotFilterKeys);
        return next;
      });
    },
    [syncToUrl, snapshotFilterKeys],
  );

  const setFilters = React.useCallback(
    (filters: Record<string, string>) => {
      setQueryState((prev) => {
        const next = { ...prev, filters: { ...filters }, page: 1 };
        if (syncToUrl) writeQueryToUrl(next, snapshotFilterKeys);
        return next;
      });
    },
    [syncToUrl, snapshotFilterKeys],
  );

  const setFilter = React.useCallback(
    (key: string, value: string) => {
      setQueryState((prev) => {
        const merged = { ...(prev.filters ?? {}) };
        if (value === '') delete merged[key];
        else merged[key] = value;
        const next = { ...prev, filters: merged, page: 1 };
        if (syncToUrl) writeQueryToUrl(next, snapshotFilterKeys);
        return next;
      });
    },
    [syncToUrl, snapshotFilterKeys],
  );

  return { query, setQuery, setPage, setSort, setSearch, setFilters, setFilter };
}
