'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type {
  DataTableColumn,
  DataTableQuery,
  DataTableResult,
  SortDirection,
  SortSpec,
} from '@/lib/data-table/types';

const SEARCH_DEBOUNCE_MS = 300;

export interface DataTableProps<TRow extends { id: string }> {
  columns: DataTableColumn<TRow>[];
  data: DataTableResult<TRow>;
  query: DataTableQuery;
  onQueryChange: (next: DataTableQuery) => void;
  loading?: boolean;
  emptyMessage?: string;
  /** Defaults to `(row) => row.id`. */
  getRowId?: (row: TRow) => string;
  onRowClick?: (row: TRow) => void;
  className?: string;
}

function nextSort(current: SortSpec[] | undefined, columnId: string): SortSpec[] {
  // Single-column toggle for the primary sort. Multi-column sort is supported
  // by the data layer; UI surface for chord-clicks is a Phase 4 enhancement.
  const head = current?.[0];
  if (!head || head.column !== columnId) {
    return [{ column: columnId, direction: 'asc' }];
  }
  const flipped: SortDirection = head.direction === 'asc' ? 'desc' : 'asc';
  return [{ column: columnId, direction: flipped }];
}

function defaultRender<TRow>(row: TRow, column: DataTableColumn<TRow>): React.ReactNode {
  if (column.formatter) return column.formatter(row);
  const value = (row as Record<string, unknown>)[column.id as string];
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export function DataTable<TRow extends { id: string }>(props: DataTableProps<TRow>): React.ReactElement {
  const {
    columns,
    data,
    query,
    onQueryChange,
    loading = false,
    emptyMessage = 'No results',
    getRowId = (row) => row.id,
    onRowClick,
    className,
  } = props;

  const [searchInput, setSearchInput] = React.useState(query.search ?? '');
  const lastEmittedSearchRef = React.useRef(query.search ?? '');

  // Keep local input in sync if parent resets the query externally.
  React.useEffect(() => {
    const incoming = query.search ?? '';
    if (incoming !== lastEmittedSearchRef.current) {
      setSearchInput(incoming);
      lastEmittedSearchRef.current = incoming;
    }
  }, [query.search]);

  // Debounce search emissions.
  React.useEffect(() => {
    if (searchInput === (query.search ?? '')) return;
    const handle = setTimeout(() => {
      lastEmittedSearchRef.current = searchInput;
      onQueryChange({ ...query, search: searchInput, page: 1 });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [searchInput, query, onQueryChange]);

  const headSort = query.sort?.[0];

  const handleSort = (columnId: string, sortable: boolean): void => {
    if (!sortable) return;
    onQueryChange({ ...query, sort: nextSort(query.sort, columnId), page: 1 });
  };

  const handlePrev = (): void => {
    if (query.page <= 1) return;
    onQueryChange({ ...query, page: query.page - 1 });
  };

  const handleNext = (): void => {
    if (!data.meta.hasMore) return;
    onQueryChange({ ...query, page: query.page + 1 });
  };

  const totalPages = Math.max(1, Math.ceil(data.meta.total / data.meta.pageSize));
  const isEmpty = !loading && data.items.length === 0;

  return (
    <div className={cn('w-full space-y-3', className)} data-slot="data-table">
      <div className="flex items-center justify-between gap-3">
        <input
          type="search"
          aria-label="Search"
          placeholder="Search..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="border-input h-9 w-full max-w-xs rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
          data-slot="data-table-search"
        />
        <div className="text-muted-foreground text-xs" data-slot="data-table-summary">
          {data.meta.total} {data.meta.total === 1 ? 'result' : 'results'}
        </div>
      </div>

      <div className="max-w-full overflow-x-auto rounded-md border" data-slot="data-table-container">
        <table className="min-w-full caption-bottom text-sm">
          <thead className="border-b">
            <tr>
              {columns.map((col) => {
                const sortable = col.sortable !== false;
                const isActive = headSort?.column === col.id;
                const dir = isActive ? headSort?.direction : undefined;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={isActive ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                    className={cn(
                      'text-muted-foreground h-10 px-3 text-left align-middle font-medium',
                      sortable && 'cursor-pointer select-none hover:text-foreground',
                    )}
                    onClick={() => handleSort(col.id as string, sortable)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {isActive ? <span aria-hidden>{dir === 'asc' ? '↑' : '↓'}</span> : null}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="text-muted-foreground p-6 text-center text-sm">
                  Loading...
                </td>
              </tr>
            ) : isEmpty ? (
              <tr>
                <td colSpan={columns.length} className="text-muted-foreground p-6 text-center text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.items.map((row) => (
                <tr
                  key={getRowId(row)}
                  className={cn('border-b last:border-0', onRowClick && 'hover:bg-muted/50 cursor-pointer')}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => (
                    <td key={col.id} className="p-3 align-middle">
                      {defaultRender(row, col)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-muted-foreground text-xs">
          Page {data.meta.page} of {totalPages}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={query.page <= 1 || loading}
            className="border-input inline-flex h-8 items-center rounded-md border px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            data-slot="data-table-prev"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={!data.meta.hasMore || loading}
            className="border-input inline-flex h-8 items-center rounded-md border px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            data-slot="data-table-next"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
