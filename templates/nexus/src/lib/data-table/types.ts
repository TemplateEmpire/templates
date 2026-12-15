/**
 * DataTable primitive — shared type definitions.
 *
 * Pagination + multi-column sort + global search + typed column definitions
 * + per-column filters + inline-edit metadata. This module is the canonical
 * contract every downstream consumer (Admin Dashboard admin, CRM CRM, etc.) composes
 * against.
 */
import type { ReactNode } from 'react';

export type SortDirection = 'asc' | 'desc';

export interface SortSpec {
  column: string;
  direction: SortDirection;
}

export type DataTableColumnType = 'string' | 'number' | 'date' | 'boolean' | 'enum';

/**
 * Typed column descriptor.
 *
 * `id` MUST match a string-keyed property on the row type; this is what links
 * the column to the underlying Drizzle column at query time.
 *
 * `formatter` receives the full row (not just the value) so consumers can
 * compose multi-field cells without re-typing per-column generics.
 */
export interface DataTableColumn<TRow> {
  id: keyof TRow & string;
  label: string;
  /** Defaults to `true`. */
  sortable?: boolean;
  /**
   * Whether this column is included in global search (server-side ILIKE OR).
   * Defaults to `true` when `type` is `'string'` (or unset); ignored otherwise.
   */
  searchable?: boolean;
  type?: DataTableColumnType;
  /** Required when `type === 'enum'`. */
  enumValues?: readonly string[];
  /** Enables the generic DataTable inline editor when `onCellEdit` is wired. */
  editable?: boolean;
  /** Optional render override for the cell. */
  formatter?: (row: TRow) => ReactNode;
}

export interface DataTableQuery {
  /** 1-indexed page number. */
  page: number;
  /** Page size; capped server-side via `executeDataTableQuery({ maxPageSize })`. */
  pageSize: number;
  /** Multi-column sort, applied left-to-right. */
  sort?: SortSpec[];
  /** Global search string; applied as ILIKE OR across searchable string columns. */
  search?: string;
  /**
   * Free-form filters keyed by name. Phase 4 B3: each filter is round-tripped
   * to the URL as `?<key>=<value>` when `useDataTableQuery({ filterKeys })`
   * declares the key. Server consumers translate keys into Drizzle WHERE
   * fragments — the primitive itself is intentionally untyped here so each
   * consumer can define its own filter vocabulary.
   *
   * Empty string or omitted = filter inactive. The hook drops empty values
   * from the URL so a "cleared" filter does not bloat shareable links.
   */
  filters?: Record<string, string>;
}

export interface DataTableMeta {
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface DataTableResult<TRow> {
  items: TRow[];
  meta: DataTableMeta;
}

/**
 * Default page size used by the React hook + component when no value is
 * supplied by the consumer.
 */
export const DEFAULT_PAGE_SIZE = 25;

/**
 * Default server-side cap. `executeDataTableQuery` will further hard-cap any
 * caller-supplied `maxPageSize` at 1000 to prevent runaway queries.
 */
export const DEFAULT_MAX_PAGE_SIZE = 100;
export const HARD_MAX_PAGE_SIZE = 1000;
