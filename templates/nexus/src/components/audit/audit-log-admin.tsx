'use client';

/**
 * `AuditLogAdmin` — top-level client component for /audit-log (Phase 4 B5).
 *
 * Composes:
 *   - Phase 3.4 DataTable for paginated / sortable / searchable rows (joined
 *     with users for who-did-it).
 *   - B3 `<DateRangeFilter>` mounted as a toolbar control (not a column header).
 *   - B5 `<ActionFilter>` multi-select for action slugs.
 *   - B5 `<AuditDetailDrawer>` opened on row click.
 *   - Generalised `<ExportButton>` for CSV / JSON export.
 *
 * URL filters:
 *   ?actions=a,b,c
 *   ?userId=<uuid>
 *   ?entityType=<type>&entityId=<id>   (entity-history mode)
 *   ?from=YYYY-MM-DD&to=YYYY-MM-DD
 *   ?search=<text>
 *
 * Entity-history mode: when `entityType` + `entityId` are present in the URL,
 * a banner surfaces above the table with a "Clear filter" affordance.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExportButton } from '@/components/import-export/export-button';
import { DataTable } from '@/components/data-table/DataTable';
import { useDataTableQuery } from '@/components/data-table/useDataTableQuery';
import { DateRangeFilter } from '@/components/data-table/DateRangeFilter';
import type { DataTableColumn, DataTableResult } from '@/lib/data-table/types';
import { cn } from '@/lib/utils';
import { ActionFilter, ActionFilterPills } from './action-filter';
import { AuditDetailDrawer } from './audit-detail-drawer';
import type { AdminAuditLogListResponse, AdminAuditLogRow } from './types';

const FILTER_KEYS = [
  'actions',
  'userId',
  'entityType',
  'entityId',
  'from',
  'to',
] as const;

const EMPTY_RESULT: DataTableResult<AdminAuditLogRow> = {
  items: [],
  meta: { total: 0, page: 1, pageSize: 50, hasMore: false },
};

interface AuditLogAdminProps {
  /** Pre-fetched list of distinct actions for the filter UI. */
  availableActions: string[];
}

export function AuditLogAdmin({ availableActions }: AuditLogAdminProps) {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();

  const { query, setQuery, setFilter, setFilters } = useDataTableQuery({
    initial: {
      page: 1,
      pageSize: 50,
      sort: [{ column: 'createdAt', direction: 'desc' }],
    },
    syncToUrl: true,
    filterKeys: FILTER_KEYS,
  });

  const filters = query.filters ?? {};
  const actionsFilter = useMemo(
    () =>
      filters.actions
        ? filters.actions.split(',').map((a) => a.trim()).filter(Boolean)
        : [],
    [filters.actions],
  );
  const userIdFilter = filters.userId ?? '';
  const entityType = filters.entityType ?? '';
  const entityId = filters.entityId ?? '';
  const from = filters.from ?? '';
  const to = filters.to ?? '';

  const [data, setData] = useState<DataTableResult<AdminAuditLogRow>>(EMPTY_RESULT);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [drawerEntry, setDrawerEntry] = useState<AdminAuditLogRow | null>(null);
  const lastReqRef = useRef(0);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(query.page));
    params.set('pageSize', String(query.pageSize));
    if (query.sort && query.sort.length > 0) {
      params.set(
        'sort',
        query.sort.map((s) => `${s.column}:${s.direction}`).join(','),
      );
    }
    if (query.search) params.set('search', query.search);
    if (actionsFilter.length > 0) params.set('actions', actionsFilter.join(','));
    if (userIdFilter) params.set('userId', userIdFilter);
    if (entityType) params.set('entityType', entityType);
    if (entityId) params.set('entityId', entityId);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return params.toString();
  }, [query, actionsFilter, userIdFilter, entityType, entityId, from, to]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;
    const reqId = ++lastReqRef.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- query-change reset pattern: flip to loading + clear stale error before re-fetching.
    setLoading(true);
    setErrorMessage(null);

    fetchWithAuth(`/api/admin/audit-log/list?${queryString}`)
      .then(async (res) => {
        if (cancelled || lastReqRef.current !== reqId) return;
        if (res.status === 403) {
          setErrorMessage('You do not have permission to view the audit log.');
          setData(EMPTY_RESULT);
          return;
        }
        if (!res.ok) {
          setErrorMessage('Failed to load audit log.');
          setData(EMPTY_RESULT);
          return;
        }
        const json = (await res.json()) as AdminAuditLogListResponse;
        setData({ items: json.data.items, meta: json.data.meta });
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage('Failed to load audit log.');
          setData(EMPTY_RESULT);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [queryString, authLoading, isAuthenticated, fetchWithAuth, refreshKey]);

  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const clearEntityScope = useCallback(() => {
    setFilters({
      ...(actionsFilter.length > 0 ? { actions: actionsFilter.join(',') } : {}),
      ...(userIdFilter ? { userId: userIdFilter } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    });
  }, [actionsFilter, userIdFilter, from, to, setFilters]);

  const columns = useMemo<DataTableColumn<AdminAuditLogRow>[]>(
    () => [
      {
        id: 'createdAt',
        label: 'When',
        sortable: true,
        type: 'date',
        searchable: false,
        formatter: (row) => (
          <time
            dateTime={row.createdAt}
            title={row.createdAt}
            className="font-mono text-xs"
          >
            {formatRelative(row.createdAt)}
          </time>
        ),
      },
      {
        id: 'userName',
        label: 'User',
        sortable: true,
        type: 'string',
        searchable: true,
        formatter: (row) =>
          row.userName ? (
            <span className="flex items-center gap-2">
              <NameAvatar name={row.userName} />
              <span className="text-sm">{row.userName}</span>
            </span>
          ) : (
            <span className="text-xs text-muted-foreground italic">System</span>
          ),
      },
      {
        id: 'action',
        label: 'Action',
        sortable: true,
        type: 'string',
        searchable: false,
        formatter: (row) => (
          <Badge variant="outline" className="font-mono text-[11px]">
            {row.action}
          </Badge>
        ),
      },
      {
        id: 'entityType',
        label: 'Entity',
        sortable: false,
        type: 'string',
        searchable: false,
        formatter: (row) =>
          row.entityType ? (
            <span className="font-mono text-xs">
              {row.entityType}
              {row.entityId ? (
                <span className="text-muted-foreground/70">
                  /{row.entityId.slice(0, 8)}
                </span>
              ) : null}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">-</span>
          ),
      },
      {
        id: 'ipAddress',
        label: 'IP',
        sortable: false,
        type: 'string',
        searchable: false,
        formatter: (row) =>
          row.ipAddress ? (
            <span className="font-mono text-[11px] text-muted-foreground">
              {row.ipAddress}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">-</span>
          ),
      },
      {
        id: 'id',
        label: '',
        sortable: false,
        type: 'string',
        searchable: false,
        formatter: (row) => (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDrawerEntry(row);
            }}
            className="text-xs text-muted-foreground hover:text-foreground underline"
          >
            View details
          </button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      {entityType && entityId ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2">
          <p className="text-sm">
            Showing audit log for{' '}
            <Badge variant="outline" className="font-mono">
              {entityType}
            </Badge>{' '}
            <span className="font-mono text-xs">{entityId.slice(0, 8)}…</span>
          </p>
          <button
            type="button"
            onClick={clearEntityScope}
            className="text-xs underline text-muted-foreground hover:text-foreground"
          >
            Clear filter
          </button>
        </div>
      ) : null}

      <Toolbar
        availableActions={availableActions}
        actionsFilter={actionsFilter}
        onActionsChange={(next) =>
          setFilter('actions', next.length === 0 ? '' : next.join(','))
        }
        from={from}
        to={to}
        onDateRangeApply={({ from: f, to: t }) => {
          setQuery({
            ...query,
            filters: {
              ...(query.filters ?? {}),
              from: f,
              to: t,
            },
            page: 1,
          });
        }}
        onRefreshClick={refresh}
        loading={loading}
        queryString={queryString}
        fetchWithAuth={fetchWithAuth}
      />

      <ActionFilterPills
        value={actionsFilter}
        onRemove={(slug) => {
          const next = actionsFilter.filter((a) => a !== slug);
          setFilter('actions', next.length === 0 ? '' : next.join(','));
        }}
      />

      {errorMessage ? (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}

      <DataTable
        columns={columns}
        data={data}
        query={query}
        onQueryChange={setQuery}
        loading={loading}
        emptyMessage="No audit-log entries match your filters."
        onRowClick={(row) => setDrawerEntry(row)}
        mobileCard={(row) => <AuditLogMobileCard row={row} />}
      />

      <AuditDetailDrawer
        open={drawerEntry !== null}
        onOpenChange={(o) => {
          if (!o) setDrawerEntry(null);
        }}
        entryId={drawerEntry?.id ?? null}
        initialEntry={drawerEntry}
        fetchWithAuth={fetchWithAuth}
      />
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────

interface ToolbarProps {
  availableActions: string[];
  actionsFilter: string[];
  onActionsChange: (next: string[]) => void;
  from: string;
  to: string;
  onDateRangeApply: (next: { from: string; to: string }) => void;
  onRefreshClick: () => void;
  loading: boolean;
  queryString: string;
  fetchWithAuth: (url: string, init?: RequestInit) => Promise<Response>;
}

function Toolbar(props: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <ActionFilter
          options={props.availableActions}
          value={props.actionsFilter}
          onChange={props.onActionsChange}
        />
        <DateRangeFilter
          label="When"
          fromValue={props.from}
          toValue={props.to}
          onApply={props.onDateRangeApply}
        />
        {(props.from || props.to) && (
          <span className="text-[11px] text-muted-foreground">
            {props.from || '…'} → {props.to || '…'}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={props.onRefreshClick}
          disabled={props.loading}
          aria-label="Refresh audit log"
        >
          <RefreshCw className={cn(props.loading && 'animate-spin')} />
        </Button>
        <ExportButton
          queryString={props.queryString}
          fetchWithAuth={props.fetchWithAuth}
          endpoint="/api/admin/audit-log/export"
          filenamePrefix="audit-log"
          label="Export audit log"
        />
        <Button asChild variant="outline" size="sm">
          <Link href="/audit-log">All entries</Link>
        </Button>
      </div>
    </div>
  );
}

function NameAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .filter(Boolean)
    .slice(0, 2)
    .join('');
  return (
    <span className="flex size-6 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-medium">
      {initials || '??'}
    </span>
  );
}

function AuditLogMobileCard({ row }: { row: AdminAuditLogRow }) {
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <time
            dateTime={row.createdAt}
            title={row.createdAt}
            className="font-mono text-xs text-muted-foreground"
          >
            {formatRelative(row.createdAt)}
          </time>
          <div className="mt-1 flex min-w-0 items-center gap-2">
            {row.userName ? <NameAvatar name={row.userName} /> : null}
            <span className="min-w-0 truncate font-medium">
              {row.userName ?? 'System'}
            </span>
          </div>
        </div>
        <Badge variant="outline" className="shrink-0 font-mono text-[11px]">
          {row.action}
        </Badge>
      </div>

      <dl className="grid min-w-0 gap-2 text-xs">
        <div className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] gap-2">
          <dt className="text-muted-foreground">Entity</dt>
          <dd className="min-w-0 break-words font-mono">
            {row.entityType ? (
              <>
                {row.entityType}
                {row.entityId ? (
                  <span className="text-muted-foreground/70">
                    /{row.entityId.slice(0, 8)}
                  </span>
                ) : null}
              </>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </dd>
        </div>
        <div className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] gap-2">
          <dt className="text-muted-foreground">IP</dt>
          <dd className="min-w-0 break-words font-mono text-muted-foreground">
            {row.ipAddress ?? 'unknown'}
          </dd>
        </div>
      </dl>

      <p className="text-xs text-muted-foreground underline-offset-2">
        Tap to view details
      </p>
    </div>
  );
}

function formatRelative(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffSec = (Date.now() - d.getTime()) / 1000;
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 7 * 86400) return `${Math.floor(diffSec / 86400)}d ago`;
  return d.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
