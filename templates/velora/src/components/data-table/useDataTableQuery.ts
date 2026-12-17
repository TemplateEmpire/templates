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
}

export interface UseDataTableQueryResult {
  query: DataTableQuery;
  setQuery: (next: DataTableQuery) => void;
  setPage: (page: number) => void;
  setSort: (sort: SortSpec[]) => void;
  setSearch: (search: string) => void;
}

const DEFAULT_QUERY: DataTableQuery = {
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  sort: [],
  search: '',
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

function readQueryFromUrl(initial: DataTableQuery): DataTableQuery {
  if (typeof window === 'undefined') return initial;
  const params = new URLSearchParams(window.location.search);
  const pageRaw = params.get('page');
  const pageSizeRaw = params.get('pageSize');
  const page = pageRaw ? Math.max(1, parseInt(pageRaw, 10) || initial.page) : initial.page;
  const pageSize = pageSizeRaw ? Math.max(1, parseInt(pageSizeRaw, 10) || initial.pageSize) : initial.pageSize;
  const sort = parseSortParam(params.get('sort'));
  const search = params.get('search') ?? initial.search ?? '';
  return { page, pageSize, sort, search };
}

function writeQueryToUrl(query: DataTableQuery): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  const sortStr = serialiseSort(query.sort);
  if (sortStr) params.set('sort', sortStr);
  else params.delete('sort');
  if (query.search) params.set('search', query.search);
  else params.delete('search');
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', next);
}

/**
 * React hook that owns the current `DataTableQuery` state.
 *
 * URL sync is opt-in (`syncToUrl: true`). When enabled, the hook reads the
 * initial query from `?page=...&sort=name:asc,age:desc&search=...` and
 * mirrors all subsequent changes back to the URL via `replaceState`.
 *
 * Phase 4 admin pages will typically wrap their consumer in a Next.js
 * `<Suspense>` boundary; the hook itself does NOT call `useSearchParams`
 * to avoid forcing that boundary on every consumer.
 */
export function useDataTableQuery(options: UseDataTableQueryOptions = {}): UseDataTableQueryResult {
  const { initial, syncToUrl = false } = options;

  const initialQuery = React.useMemo<DataTableQuery>(
    () => ({ ...DEFAULT_QUERY, ...initial }),
    // intentional: only seed once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [query, setQueryState] = React.useState<DataTableQuery>(() =>
    syncToUrl ? readQueryFromUrl(initialQuery) : initialQuery,
  );

  const setQuery = React.useCallback(
    (next: DataTableQuery) => {
      setQueryState(next);
      if (syncToUrl) writeQueryToUrl(next);
    },
    [syncToUrl],
  );

  const setPage = React.useCallback(
    (page: number) => {
      setQuery({ ...query, page });
    },
    [query, setQuery],
  );

  const setSort = React.useCallback(
    (sort: SortSpec[]) => {
      setQuery({ ...query, sort, page: 1 });
    },
    [query, setQuery],
  );

  const setSearch = React.useCallback(
    (search: string) => {
      setQuery({ ...query, search, page: 1 });
    },
    [query, setQuery],
  );

  return { query, setQuery, setPage, setSort, setSearch };
}
