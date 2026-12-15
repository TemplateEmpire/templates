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

/**
 * Phase 4 B3 — selection contract for bulk operations.
 *
 * The DataTable owns rendering of the leading checkbox column + the bulk
 * action bar; the consumer owns:
 *   - Which row ids are currently selected (`selected: Set<string>`)
 *   - The mutation handlers attached to `bulkActions`
 *   - "Select all matching" semantics — the DataTable cannot know the global
 *     id set, so it exposes a callback the consumer wires to its own data
 *     fetch (typically a paginated /list call with pageSize=cap).
 */
export interface DataTableSelection {
  selected: Set<string>;
  onSelect: (id: string, selected: boolean) => void;
  onSelectAllPage: (selected: boolean) => void;
  /**
   * Render slot for bulk action buttons (Suspend / Delete / Export…). Shown
   * in the bulk bar alongside the count + "Clear" + "Select all matching"
   * controls. The DataTable does not arrange these — the consumer composes
   * the layout it wants.
   */
  bulkActions?: React.ReactNode;
  /**
   * Optional "select all matching" callback. When provided, the bulk bar
   * shows an inline link the admin can click to extend selection to every
   * row that matches the current query (not just the visible page). The
   * DataTable hands the consumer the row ids on the current page only — the
   * consumer is responsible for fetching the full id set and merging it
   * into its `selected` state.
   *
   * `total` is the meta total surfaced from the data result so the consumer
   * can render "Select all 412 matching" without a second query.
   */
  onSelectAllMatching?: (total: number) => void;
  /**
   * Optional surfaced label e.g. "412 of 412 selected". When omitted, the
   * bar shows "{N} selected".
   */
  matchAllSummary?: string;
}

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
  /** Phase 4 B3 — opt-in bulk-selection wiring. */
  selection?: DataTableSelection;
  onCellEdit?: (row: TRow, column: DataTableColumn<TRow>, value: string) => void | Promise<void>;
  /**
   * Optional compact row renderer for narrow screens. When provided, the
   * desktop table is hidden below `sm` and rows render as stacked cards.
   */
  mobileCard?: (row: TRow) => React.ReactNode;
  /**
   * Phase 4 B3 — header-cell slot for type-appropriate filter UI (e.g. a
   * date-range popover on `createdAt`). Returned ReactNode is rendered to
   * the right of the label. The slot's click handler MUST stopPropagation
   * to avoid firing the column sort.
   */
  headerSlot?: (column: DataTableColumn<TRow>) => React.ReactNode;
}

function nextSort(current: SortSpec[] | undefined, columnId: string, append = false): SortSpec[] {
  if (!append) {
    const head = current?.[0];
    if (!head || head.column !== columnId) {
      return [{ column: columnId, direction: 'asc' }];
    }
    const flipped: SortDirection = head.direction === 'asc' ? 'desc' : 'asc';
    return [{ column: columnId, direction: flipped }];
  }

  const existing = current ?? [];
  const index = existing.findIndex((spec) => spec.column === columnId);
  if (index === -1) {
    return [...existing, { column: columnId, direction: 'asc' }];
  }
  const next = [...existing];
  const currentSpec = next[index]!;
  if (currentSpec.direction === 'asc') {
    next[index] = { column: columnId, direction: 'desc' };
    return next;
  }
  next.splice(index, 1);
  if (next.length === 0) {
    return [{ column: columnId, direction: 'asc' }];
  }
  return next;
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
    selection,
    onCellEdit,
    headerSlot,
    mobileCard,
  } = props;

  const [searchInput, setSearchInput] = React.useState(query.search ?? '');
  const [editingCell, setEditingCell] = React.useState<{ rowId: string; columnId: string } | null>(null);
  const [editDraft, setEditDraft] = React.useState('');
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

  const handleSort = (columnId: string, sortable: boolean, event?: React.MouseEvent): void => {
    if (!sortable) return;
    onQueryChange({ ...query, sort: nextSort(query.sort, columnId, event?.shiftKey), page: 1 });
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

  // ─── Selection helpers ──────────────────────────────────
  const pageIds = React.useMemo(() => data.items.map((r) => getRowId(r)), [data.items, getRowId]);
  const allPageSelected =
    selection !== undefined && pageIds.length > 0 && pageIds.every((id) => selection.selected.has(id));
  const somePageSelected =
    selection !== undefined && !allPageSelected && pageIds.some((id) => selection.selected.has(id));
  const selectedCount = selection?.selected.size ?? 0;

  const colCount = columns.length + (selection ? 1 : 0);

  const renderCell = (row: TRow, column: DataTableColumn<TRow>): React.ReactNode => {
    const rowId = getRowId(row);
    const rendered = defaultRender(row, column);
    const rawValue = (row as Record<string, unknown>)[column.id as string];
    const textValue = rawValue === null || rawValue === undefined ? '' : String(rawValue);
    const isEditing = editingCell?.rowId === rowId && editingCell.columnId === column.id;

    if (isEditing) {
      return (
        <div className="flex min-w-48 items-center gap-2" onClick={(event) => event.stopPropagation()}>
          <input
            aria-label={`Edit ${column.label}`}
            value={editDraft}
            onChange={(event) => setEditDraft(event.target.value)}
            className="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              void Promise.resolve(onCellEdit?.(row, column, editDraft)).then(() => setEditingCell(null));
            }}
            className="rounded-md border border-input px-2 py-1 text-xs"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditingCell(null)}
            className="rounded-md border border-input px-2 py-1 text-xs text-muted-foreground"
          >
            Cancel
          </button>
        </div>
      );
    }

    if (column.editable && onCellEdit) {
      return (
        <button
          type="button"
          aria-label={`Edit ${column.label} for ${textValue}`}
          onClick={(event) => {
            event.stopPropagation();
            setEditingCell({ rowId, columnId: column.id });
            setEditDraft(textValue);
          }}
          className="w-full rounded-sm text-left underline-offset-2 hover:underline"
          data-slot="data-table-inline-edit-trigger"
        >
          {rendered}
        </button>
      );
    }

    return rendered;
  };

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

      {selection && selectedCount > 0 ? (
        <BulkBar
          selectedCount={selectedCount}
          total={data.meta.total}
          matchAllSummary={selection.matchAllSummary}
          onClear={() => {
            for (const id of Array.from(selection.selected)) selection.onSelect(id, false);
          }}
          onSelectAllMatching={
            selection.onSelectAllMatching
              ? () => selection.onSelectAllMatching!(data.meta.total)
              : undefined
          }
        >
          {selection.bulkActions}
        </BulkBar>
      ) : null}

      {mobileCard ? (
        <div className="space-y-3 sm:hidden" data-slot="data-table-mobile-list">
          {loading ? (
            <div className="text-muted-foreground rounded-md border p-6 text-center text-sm">
              Loading...
            </div>
          ) : isEmpty ? (
            <div className="text-muted-foreground rounded-md border p-6 text-center text-sm">
              {emptyMessage}
            </div>
          ) : (
            data.items.map((row) => {
              const id = getRowId(row);
              const isSelected = selection?.selected.has(id) ?? false;
              return (
                <div
                  key={id}
                  className={cn(
                    'rounded-md border bg-card p-3 text-sm',
                    onRowClick && 'cursor-pointer hover:bg-muted/50',
                    isSelected && 'bg-muted/40',
                  )}
                  role={onRowClick ? 'button' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onRowClick(row);
                          }
                        }
                      : undefined
                  }
                  data-state={isSelected ? 'selected' : undefined}
                >
                  {mobileCard(row)}
                </div>
              );
            })
          )}
        </div>
      ) : null}

      <div
        className={cn(
          'max-w-full overflow-x-auto rounded-md border',
          mobileCard && 'hidden sm:block',
        )}
        data-slot="data-table-container"
      >
        <table className="min-w-full caption-bottom text-sm">
          <thead className="border-b">
            <tr>
              {selection ? (
                <th scope="col" className="w-10 px-3 py-2 align-middle">
                  <input
                    type="checkbox"
                    aria-label={allPageSelected ? 'Deselect all on page' : 'Select all on page'}
                    checked={allPageSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = somePageSelected;
                    }}
                    onChange={(e) => selection.onSelectAllPage(e.currentTarget.checked)}
                    className="size-4 cursor-pointer rounded border-input accent-primary"
                    data-slot="data-table-select-all"
                  />
                </th>
              ) : null}
              {columns.map((col) => {
                const sortable = col.sortable !== false;
                const sortIndex = query.sort?.findIndex((spec) => spec.column === col.id) ?? -1;
                const activeSort = sortIndex >= 0 ? query.sort?.[sortIndex] : undefined;
                const isActive = activeSort !== undefined;
                const dir = activeSort?.direction;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={isActive ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                    className={cn(
                      'text-muted-foreground h-10 px-3 text-left align-middle font-medium',
                      sortable && 'cursor-pointer select-none hover:text-foreground',
                    )}
                    onClick={(event) => handleSort(col.id as string, sortable, event)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {isActive ? <span aria-hidden>{dir === 'asc' ? '↑' : '↓'}</span> : null}
                      {query.sort && query.sort.length > 1 && sortIndex >= 0 ? (
                        <span
                          className="rounded bg-muted px-1 text-[10px] text-muted-foreground"
                          aria-label={`Sort priority ${sortIndex + 1}`}
                        >
                          {sortIndex + 1}
                        </span>
                      ) : null}
                      {headerSlot ? headerSlot(col) : null}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={colCount} className="text-muted-foreground p-6 text-center text-sm">
                  Loading...
                </td>
              </tr>
            ) : isEmpty ? (
              <tr>
                <td colSpan={colCount} className="text-muted-foreground p-6 text-center text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.items.map((row) => {
                const id = getRowId(row);
                const isSelected = selection?.selected.has(id) ?? false;
                return (
                  <tr
                    key={id}
                    className={cn(
                      'border-b last:border-0',
                      onRowClick && 'hover:bg-muted/50 cursor-pointer',
                      isSelected && 'bg-muted/40',
                    )}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    data-state={isSelected ? 'selected' : undefined}
                  >
                    {selection ? (
                      <td className="w-10 px-3 align-middle" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${id}`}
                          checked={isSelected}
                          onChange={(e) => selection.onSelect(id, e.currentTarget.checked)}
                          className="size-4 cursor-pointer rounded border-input accent-primary"
                          data-slot="data-table-row-select"
                        />
                      </td>
                    ) : null}
                    {columns.map((col) => (
                      <td key={col.id} className="p-3 align-middle">
                        {renderCell(row, col)}
                      </td>
                    ))}
                  </tr>
                );
              })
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

interface BulkBarProps {
  selectedCount: number;
  total: number;
  matchAllSummary?: string;
  onClear: () => void;
  onSelectAllMatching?: () => void;
  children?: React.ReactNode;
}

/**
 * The strip above the table that surfaces selected count + bulk actions.
 * Kept inside this module so the contract is colocated with `DataTable`.
 */
function BulkBar(props: BulkBarProps): React.ReactElement {
  const showMatchAll =
    props.onSelectAllMatching !== undefined && props.selectedCount < props.total;
  return (
    <div
      className="flex flex-wrap items-center gap-3 rounded-md border border-primary/40 bg-primary/5 px-3 py-2 text-sm"
      data-slot="data-table-bulk-bar"
      role="region"
      aria-label="Bulk actions"
    >
      <span className="font-medium">
        {props.matchAllSummary ?? `${props.selectedCount} selected`}
      </span>
      <button
        type="button"
        onClick={props.onClear}
        className="text-muted-foreground hover:text-foreground text-xs underline"
        data-slot="data-table-bulk-clear"
      >
        Clear
      </button>
      {showMatchAll ? (
        <button
          type="button"
          onClick={props.onSelectAllMatching}
          className="text-primary hover:underline text-xs"
          data-slot="data-table-bulk-select-all-matching"
        >
          Select all {props.total} matching
        </button>
      ) : null}
      <div className="ml-auto flex flex-wrap items-center gap-2" data-slot="data-table-bulk-actions">
        {props.children}
      </div>
    </div>
  );
}
