// Server-only by convention: imports `@/lib/db`, which is the canonical
// server-side database export. No `server-only` package import here — the
// kit treats that as an optional Next.js convention (not a hard dep).
import { and, asc, desc, eq, getTableColumns, gte, ilike, lte, or, sql, type SQL } from 'drizzle-orm';
import type { PgTable, PgColumn } from 'drizzle-orm/pg-core';
import { db } from '@/lib/db';
import {
  DEFAULT_MAX_PAGE_SIZE,
  HARD_MAX_PAGE_SIZE,
  type DataTableColumn,
  type DataTableQuery,
  type DataTableResult,
  type SortSpec,
} from './types';

/**
 * Escape characters that have special meaning inside an ILIKE pattern.
 * Without this, a user typing `50%` would match every row.
 */
function escapeIlikeLiteral(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

/**
 * Resolve a Drizzle column from a runtime column id. Returns `undefined`
 * when the id does not map to a column on the table — callers MUST treat
 * this as "skip / ignore" rather than throwing, so a stale URL search
 * param can never break the page.
 */
function resolveColumn(table: PgTable, columnId: string): PgColumn | undefined {
  const cols = getTableColumns(table) as Record<string, PgColumn>;
  return cols[columnId];
}

/**
 * Determine which columns participate in global search.
 *
 * A column is searchable when:
 *  - `searchable !== false` AND
 *  - `type === 'string'` OR `type` is unset.
 *
 * The legacy "string-or-unset" rule keeps existing developer-defined columns
 * (which may not declare a type) working without explicit opt-in.
 */
function searchableColumns<TRow>(columns: DataTableColumn<TRow>[]): DataTableColumn<TRow>[] {
  return columns.filter((c) => c.searchable !== false && (c.type === 'string' || c.type === undefined));
}

/**
 * Build a single ORDER BY clause from a sort spec, ignoring entries whose
 * column id is not declared sortable in the column list.
 */
function buildOrderBy<TRow>(
  table: PgTable,
  columns: DataTableColumn<TRow>[],
  sort: SortSpec[] | undefined,
): SQL[] {
  if (!sort || sort.length === 0) return [];
  const sortableIds = new Set(
    columns.filter((c) => c.sortable !== false).map((c) => c.id as string),
  );
  const out: SQL[] = [];
  for (const spec of sort) {
    if (!sortableIds.has(spec.column)) continue;
    const col = resolveColumn(table, spec.column);
    if (!col) continue;
    out.push(spec.direction === 'desc' ? desc(col) : asc(col));
  }
  return out;
}

/**
 * Build the WHERE fragment for a global search string. Returns `undefined`
 * when search is empty or no columns are searchable.
 */
function buildSearchWhere<TRow>(
  table: PgTable,
  columns: DataTableColumn<TRow>[],
  search: string | undefined,
): SQL | undefined {
  if (!search) return undefined;
  const trimmed = search.trim();
  if (trimmed.length === 0) return undefined;
  const cols = searchableColumns(columns);
  if (cols.length === 0) return undefined;
  const pattern = `%${escapeIlikeLiteral(trimmed)}%`;
  const clauses: SQL[] = [];
  for (const c of cols) {
    const col = resolveColumn(table, c.id as string);
    if (!col) continue;
    clauses.push(ilike(col, pattern));
  }
  if (clauses.length === 0) return undefined;
  return or(...clauses);
}

function nonEmptyFilterValue(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function buildFilterWhere<TRow>(
  table: PgTable,
  columns: DataTableColumn<TRow>[],
  filters: Record<string, string> | undefined,
): SQL | undefined {
  if (!filters) return undefined;
  const clauses: SQL[] = [];

  for (const column of columns) {
    const dbColumn = resolveColumn(table, column.id as string);
    if (!dbColumn) continue;

    const directValue = nonEmptyFilterValue(filters[column.id as string]);
    if (directValue) {
      if (column.type === 'number') {
        const numeric = Number(directValue);
        if (Number.isFinite(numeric)) clauses.push(eq(dbColumn, numeric));
      } else if (column.type === 'boolean') {
        if (directValue === 'true' || directValue === 'false') clauses.push(eq(dbColumn, directValue === 'true'));
      } else if (column.type === 'enum') {
        if (!column.enumValues || column.enumValues.includes(directValue)) clauses.push(eq(dbColumn, directValue));
      } else if (column.type === 'date') {
        clauses.push(eq(dbColumn, directValue));
      } else {
        clauses.push(ilike(dbColumn, `%${escapeIlikeLiteral(directValue)}%`));
      }
    }

    if (column.type === 'date') {
      const fromValue = nonEmptyFilterValue(filters[`${column.id as string}From`]);
      const toValue = nonEmptyFilterValue(filters[`${column.id as string}To`]);
      if (fromValue) clauses.push(gte(dbColumn, fromValue));
      if (toValue) clauses.push(lte(dbColumn, toValue));
    }
  }

  return clauses.length > 0 ? and(...clauses) : undefined;
}

export interface ExecuteDataTableQueryOptions<TRow> {
  table: PgTable;
  columns: DataTableColumn<TRow>[];
  query: DataTableQuery;
  /** Optional row-level scope, e.g. `eq(users.tenantId, currentTenantId)`. */
  where?: SQL | undefined;
  /** Optional row transform (e.g. redact sensitive columns) applied after fetch. */
  transform?: (row: Record<string, unknown>) => TRow;
  /** Caller cap on page size; defaults to 100. Hard-capped at 1000. */
  maxPageSize?: number;
}

/**
 * Execute a paginated, sorted, searchable query against a Drizzle PostgreSQL
 * table. Returns rows + paging metadata.
 *
 * Server-only by design — DataTable's React component receives the result
 * shape, not the helper itself.
 */
export async function executeDataTableQuery<TRow>(
  opts: ExecuteDataTableQueryOptions<TRow>,
): Promise<DataTableResult<TRow>> {
  const { table, columns, query, where, transform } = opts;

  const cap = Math.min(opts.maxPageSize ?? DEFAULT_MAX_PAGE_SIZE, HARD_MAX_PAGE_SIZE);
  const pageSize = Math.max(1, Math.min(query.pageSize, cap));
  const page = Math.max(1, query.page);
  const offset = (page - 1) * pageSize;

  const searchWhere = buildSearchWhere(table, columns, query.search);
  const filterWhere = buildFilterWhere(table, columns, query.filters);
  const whereClauses = [where, searchWhere, filterWhere].filter(Boolean) as SQL[];
  const combinedWhere = whereClauses.length > 0 ? and(...whereClauses) : undefined;

  const orderBy = buildOrderBy(table, columns, query.sort);

  // Items query
  const baseSelect = db.select().from(table);
  const filtered = combinedWhere ? baseSelect.where(combinedWhere) : baseSelect;
  const ordered = orderBy.length > 0 ? filtered.orderBy(...orderBy) : filtered;
  const rowsRaw = await ordered.limit(pageSize).offset(offset);

  // Count query (parallel-eligible but kept sequential to keep transactional
  // semantics simple in the common case; Drizzle does not support a single-
  // pass `count(*) over()` portably across drivers).
  const baseCount = db.select({ value: sql<number>`count(*)::int` }).from(table);
  const countQuery = combinedWhere ? baseCount.where(combinedWhere) : baseCount;
  const countRows = await countQuery;
  const total = countRows[0]?.value ?? 0;

  const items: TRow[] = transform
    ? rowsRaw.map((r) => transform(r as Record<string, unknown>))
    : (rowsRaw as TRow[]);

  return {
    items,
    meta: {
      total,
      page,
      pageSize,
      hasMore: page * pageSize < total,
    },
  };
}
