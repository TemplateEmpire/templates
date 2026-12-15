'use client';

/**
 * `UsersAdmin` — top-level client component for /users.
 *
 * Phase 4 B2: Composes the Phase 3.4 DataTable primitive + B1 RBAC + the
 * invite/edit modals + the user detail drawer.
 *
 * Phase 4 B3: Adds bulk selection + bulk Suspend/Activate/Delete, URL-synced
 * filters (status / role / createdFrom / createdTo), inline role editing on
 * the role column, and a date-range filter on the createdAt column.
 *
 * Architecture:
 *   - DataTable owns search / sort / pagination + selection rendering. The
 *     `selection` prop wires checkboxes; the toolbar's filter pills round-
 *     trip via `query.filters` and the `useDataTableQuery` hook serialises
 *     them to the URL.
 *   - Filter pills (status / role) live INSIDE `query.filters` so a
 *     bookmarked URL restores them. The local `queryString` builder reads
 *     filters from `query.filters` rather than separate state.
 *   - Row-action menu uses the existing synthetic `id`-keyed column (B2
 *     pattern) — the new selection column is rendered by the primitive
 *     itself, not the consumer.
 *   - Modals (invite / edit / bulk-confirm) and the user detail drawer are
 *     siblings; each bubbles a refresh signal back so the table re-fetches.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, RefreshCw, Upload, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { ExportButton } from '@/components/import-export/export-button';
import { DataTable } from '@/components/data-table/DataTable';
import { useDataTableQuery } from '@/components/data-table/useDataTableQuery';
import { DateRangeFilter } from '@/components/data-table/DateRangeFilter';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { DataTableColumn, DataTableResult } from '@/lib/data-table/types';
import { cn } from '@/lib/utils';
import { InviteUserModal } from './invite-user-modal';
import { EditUserModal } from './edit-user-modal';
import { UserDetailDrawer } from './user-detail-drawer';
import { StatusBadge } from './status-badge';
import { InlineRoleSelect } from './inline-role-select';
import { BulkConfirmDialog, type BulkOpVariant } from './bulk-confirm-dialog';
import type {
  AdminRoleSlug,
  AdminUserListResponse,
  AdminUserRow,
  AdminUserStatus,
} from './types';

type StatusFilter = 'all' | AdminUserStatus;
type RoleFilter = 'all' | AdminRoleSlug;

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'suspended', label: 'Suspended' },
];

const ROLE_FILTERS: Array<{ value: RoleFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

// Filter keys round-tripped to the URL via useDataTableQuery({ filterKeys }).
// Keep this ordered so the URL reads naturally left-to-right.
const FILTER_KEYS = ['status', 'role', 'createdFrom', 'createdTo'] as const;

const EMPTY_RESULT: DataTableResult<AdminUserRow> = {
  items: [],
  meta: { total: 0, page: 1, pageSize: 25, hasMore: false },
};

interface BulkConfirmState {
  variant: BulkOpVariant;
  ids: string[];
}

export function UsersAdmin() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();

  const { query, setQuery, setFilter } = useDataTableQuery({
    initial: { page: 1, pageSize: 25, sort: [{ column: 'createdAt', direction: 'desc' }] },
    syncToUrl: true,
    filterKeys: FILTER_KEYS,
  });

  // Pull the typed filter values back out of the generic Record<string,string>
  // bag so downstream components work with concrete enums.
  const filters = query.filters ?? {};
  const statusFilter: StatusFilter = isStatusFilter(filters.status) ? filters.status : 'all';
  const roleFilter: RoleFilter = isRoleFilter(filters.role) ? filters.role : 'all';
  const createdFrom = filters.createdFrom ?? '';
  const createdTo = filters.createdTo ?? '';

  const [data, setData] = useState<DataTableResult<AdminUserRow>>(EMPTY_RESULT);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminUserRow | null>(null);
  const [drawerTarget, setDrawerTarget] = useState<AdminUserRow | null>(null);
  const [actionInFlight, setActionInFlight] = useState<string | null>(null);

  // Bulk selection (Phase 4 B3). Set tracks ids — could span pages or all
  // matching rows.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkConfirm, setBulkConfirm] = useState<BulkConfirmState | null>(null);
  const [bulkPending, setBulkPending] = useState(false);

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
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (roleFilter !== 'all') params.set('role', roleFilter);
    if (createdFrom) params.set('createdFrom', createdFrom);
    if (createdTo) params.set('createdTo', createdTo);
    return params.toString();
  }, [query, statusFilter, roleFilter, createdFrom, createdTo]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;
    const reqId = ++lastReqRef.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- query-change reset pattern: flip to loading + clear stale error before re-fetching, mirroring (dashboard)/audit-log.
    setLoading(true);
    setErrorMessage(null);

    fetchWithAuth(`/api/admin/users/list?${queryString}`)
      .then(async (res) => {
        if (cancelled || lastReqRef.current !== reqId) return;
        if (res.status === 403) {
          setErrorMessage('You do not have permission to manage users.');
          setData(EMPTY_RESULT);
          return;
        }
        if (!res.ok) {
          setErrorMessage('Failed to load users.');
          setData(EMPTY_RESULT);
          return;
        }
        const json = (await res.json()) as AdminUserListResponse;
        setData({ items: json.data.items, meta: json.data.meta });
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage('Failed to load users.');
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

  const performAction = useCallback(
    async (key: string, fn: () => Promise<Response>): Promise<void> => {
      setActionInFlight(key);
      try {
        const res = await fn();
        if (res.ok) refresh();
      } finally {
        setActionInFlight(null);
      }
    },
    [refresh],
  );

  const handleForceLogout = useCallback(
    (user: AdminUserRow) => {
      if (!window.confirm(`Force-logout ${user.email}? All their sessions will be revoked.`)) {
        return;
      }
      void performAction(`logout-${user.id}`, () =>
        fetchWithAuth(`/api/admin/users/${user.id}/force-logout`, { method: 'POST' }),
      );
    },
    [fetchWithAuth, performAction],
  );

  const handleToggleStatus = useCallback(
    (user: AdminUserRow) => {
      const next = user.status === 'suspended' ? 'active' : 'suspended';
      void performAction(`status-${user.id}`, () =>
        fetchWithAuth(`/api/admin/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: next }),
        }),
      );
    },
    [fetchWithAuth, performAction],
  );

  const handleResetPassword = useCallback(
    (user: AdminUserRow) => {
      if (!window.confirm(`Send a password-reset email to ${user.email}?`)) return;
      void performAction(`reset-${user.id}`, () =>
        fetchWithAuth(`/api/admin/users/${user.id}/reset-password`, { method: 'POST' }),
      );
    },
    [fetchWithAuth, performAction],
  );

  const handleDelete = useCallback(
    (user: AdminUserRow) => {
      if (
        !window.confirm(
          `Permanently delete ${user.email}? This anonymises their PII and revokes all sessions.`,
        )
      ) {
        return;
      }
      void performAction(`delete-${user.id}`, () =>
        fetchWithAuth(`/api/admin/users/${user.id}`, { method: 'DELETE' }),
      );
    },
    [fetchWithAuth, performAction],
  );

  // Inline role change — surfaces success flash via the InlineRoleSelect
  // component itself; here we just resolve/reject the promise.
  const handleInlineRoleChange = useCallback(
    async (userId: string, roleSlug: AdminRoleSlug): Promise<void> => {
      const res = await fetchWithAuth(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleSlug }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        throw new Error(json?.error?.message ?? `Role change failed (HTTP ${res.status})`);
      }
      // Don't trigger a full refresh — the optimistic update already
      // reflects the new value, and refetching would clear the success flash
      // mid-animation.
    },
    [fetchWithAuth],
  );

  // ─── Bulk-selection handlers ────────────────────────────
  const handleSelect = useCallback((id: string, sel: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (sel) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const handleSelectAllPage = useCallback(
    (sel: boolean) => {
      setSelected((prev) => {
        const next = new Set(prev);
        for (const row of data.items) {
          if (sel) next.add(row.id);
          else next.delete(row.id);
        }
        return next;
      });
    },
    [data.items],
  );

  const handleSelectAllMatching = useCallback(
    async (total: number) => {
      // Fetch capped id list using current filters. The server caps at 100;
      // if total > 100, the bulk endpoint will refuse anything larger and
      // we surface that via the count summary.
      try {
        const params = new URLSearchParams(queryString);
        params.set('idsOnly', 'true');
        params.delete('page');
        params.delete('pageSize');
        const res = await fetchWithAuth(`/api/admin/users/list?${params.toString()}`);
        if (!res.ok) {
          toast.error('Could not select all matching');
          return;
        }
        const json = (await res.json()) as { data: { ids: string[] } };
        const fetched = json.data.ids;
        setSelected(new Set(fetched));
        if (total > fetched.length) {
          toast.message(`${fetched.length} of ${total} selected`, {
            description: `Bulk operations are capped at ${fetched.length}. Refine filters to act on more.`,
          });
        }
      } catch {
        toast.error('Could not select all matching');
      }
    },
    [fetchWithAuth, queryString],
  );

  const requestBulk = useCallback(
    (variant: BulkOpVariant) => {
      const ids = Array.from(selected);
      if (ids.length === 0) return;
      setBulkConfirm({ variant, ids });
    },
    [selected],
  );

  const runBulkOp = useCallback(async () => {
    if (!bulkConfirm) return;
    setBulkPending(true);
    try {
      const path =
        bulkConfirm.variant === 'delete'
          ? '/api/admin/users/bulk-delete'
          : '/api/admin/users/bulk-status';
      const body =
        bulkConfirm.variant === 'delete'
          ? { ids: bulkConfirm.ids }
          : {
              ids: bulkConfirm.ids,
              status: bulkConfirm.variant === 'suspend' ? 'suspended' : 'active',
            };
      const res = await fetchWithAuth(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
        toast.error('Bulk operation failed', {
          description: json?.error?.message ?? `HTTP ${res.status}`,
        });
        return;
      }
      const json = (await res.json()) as {
        data: { processed: number; failed: Array<{ id: string; reason: string }> };
      };
      const { processed, failed } = json.data;
      if (failed.length === 0) {
        toast.success(`${processed} user${processed === 1 ? '' : 's'} updated`);
      } else {
        toast.message(`${processed} updated, ${failed.length} skipped`, {
          description: failed.map((f) => `${f.id}: ${f.reason}`).slice(0, 3).join('\n'),
        });
      }
      setSelected(new Set());
      setBulkConfirm(null);
      refresh();
    } finally {
      setBulkPending(false);
    }
  }, [bulkConfirm, fetchWithAuth, refresh]);

  const columns = useMemo<DataTableColumn<AdminUserRow>[]>(
    () => [
      {
        id: 'name',
        label: 'Name',
        sortable: true,
        type: 'string',
        searchable: true,
        formatter: (row) => (
          <div className="flex items-center gap-3">
            <NameAvatar user={row} />
            <span className="font-medium">{row.name}</span>
          </div>
        ),
      },
      {
        id: 'email',
        label: 'Email',
        sortable: true,
        type: 'string',
        searchable: true,
      },
      {
        id: 'role',
        label: 'Role',
        sortable: true,
        type: 'string',
        searchable: false,
        formatter: (row) => (
          <InlineRoleSelect
            userId={row.id}
            currentRole={
              (['admin', 'editor', 'viewer'] as readonly string[]).includes(row.role)
                ? (row.role as AdminRoleSlug)
                : 'viewer'
            }
            // Server enforces roles:assign — UI shows the select to all and
            // surfaces a toast on 403. A future B-pass can wire a /me
            // permissions endpoint to render the read-only badge variant.
            canAssign
            onChange={(next) => handleInlineRoleChange(row.id, next)}
          />
        ),
      },
      {
        id: 'status',
        label: 'Status',
        sortable: true,
        type: 'string',
        searchable: false,
        formatter: (row) => <StatusBadge status={row.status} />,
      },
      {
        id: 'lastLoginAt',
        label: 'Last login',
        sortable: false,
        type: 'date',
        searchable: false,
        formatter: (row) =>
          row.lastLoginAt ? formatRelative(row.lastLoginAt) : (
            <span className="text-muted-foreground">Never</span>
          ),
      },
      {
        id: 'createdAt',
        label: 'Created',
        sortable: true,
        type: 'date',
        searchable: false,
        formatter: (row) => formatDate(row.createdAt),
      },
      {
        // Re-use the `id` column for the synthetic actions cell. The column
        // type requires `id: keyof TRow & string`; `id` exists on every row,
        // and we mark it non-sortable + non-searchable so the data layer
        // never references it. The `formatter` override fully replaces the
        // built-in renderer with our action menu.
        id: 'id',
        label: '',
        sortable: false,
        type: 'string',
        searchable: false,
        formatter: (row) => (
          <RowActions
            user={row}
            onView={() => setDrawerTarget(row)}
            onEdit={() => setEditTarget(row)}
            onForceLogout={() => handleForceLogout(row)}
            onToggleStatus={() => handleToggleStatus(row)}
            onResetPassword={() => handleResetPassword(row)}
            onDelete={() => handleDelete(row)}
          />
        ),
      },
    ],
    [
      handleDelete,
      handleForceLogout,
      handleResetPassword,
      handleToggleStatus,
      handleInlineRoleChange,
    ],
  );

  return (
    <div className="space-y-4">
      <Toolbar
        statusFilter={statusFilter}
        onStatusFilterChange={(v) => setFilter('status', v === 'all' ? '' : v)}
        roleFilter={roleFilter}
        onRoleFilterChange={(v) => setFilter('role', v === 'all' ? '' : v)}
        onInviteClick={() => setInviteOpen(true)}
        onRefreshClick={refresh}
        loading={loading}
        queryString={queryString}
        fetchWithAuth={fetchWithAuth}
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
        emptyMessage="No users match your filters."
        onRowClick={(row) => setDrawerTarget(row)}
        selection={{
          selected,
          onSelect: handleSelect,
          onSelectAllPage: handleSelectAllPage,
          onSelectAllMatching: handleSelectAllMatching,
          matchAllSummary: `${selected.size} selected`,
          bulkActions: (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => requestBulk('activate')}
                disabled={actionInFlight !== null}
              >
                Activate
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => requestBulk('suspend')}
                disabled={actionInFlight !== null}
              >
                Suspend
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => requestBulk('delete')}
                disabled={actionInFlight !== null}
              >
                Delete
              </Button>
            </>
          ),
        }}
        headerSlot={(col) =>
          col.id === 'createdAt' ? (
            <DateRangeFilter
              label="Created"
              fromValue={createdFrom}
              toValue={createdTo}
              onApply={({ from, to }) => {
                // Apply both at once so we don't write the URL twice.
                setQuery({
                  ...query,
                  filters: {
                    ...(query.filters ?? {}),
                    createdFrom: from,
                    createdTo: to,
                  },
                  page: 1,
                });
              }}
            />
          ) : null
        }
      />

      <InviteUserModal
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        fetchWithAuth={fetchWithAuth}
        onInvited={refresh}
      />
      <EditUserModal
        open={editTarget !== null}
        onOpenChange={(o) => {
          if (!o) setEditTarget(null);
        }}
        user={editTarget}
        fetchWithAuth={fetchWithAuth}
        onSaved={refresh}
      />
      <UserDetailDrawer
        open={drawerTarget !== null}
        onOpenChange={(o) => {
          if (!o) setDrawerTarget(null);
        }}
        user={drawerTarget}
        fetchWithAuth={fetchWithAuth}
      />
      {bulkConfirm ? (
        <BulkConfirmDialog
          open
          variant={bulkConfirm.variant}
          count={bulkConfirm.ids.length}
          pending={bulkPending}
          onConfirm={() => void runBulkOp()}
          onOpenChange={(o) => {
            if (!o) setBulkConfirm(null);
          }}
        />
      ) : null}
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────

function isStatusFilter(v: string | undefined): v is StatusFilter {
  return v === 'all' || v === 'active' || v === 'pending' || v === 'suspended';
}

function isRoleFilter(v: string | undefined): v is RoleFilter {
  return v === 'all' || v === 'admin' || v === 'editor' || v === 'viewer';
}

interface ToolbarProps {
  statusFilter: StatusFilter;
  onStatusFilterChange: (next: StatusFilter) => void;
  roleFilter: RoleFilter;
  onRoleFilterChange: (next: RoleFilter) => void;
  onInviteClick: () => void;
  onRefreshClick: () => void;
  loading: boolean;
  // Phase 4 B4 — pass-through for the import/export controls. The export
  // dropdown re-uses the current filter set; the import button is a plain
  // navigation to /users/import.
  queryString: string;
  fetchWithAuth: (url: string, init?: RequestInit) => Promise<Response>;
}

function Toolbar(props: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <FilterPills
          label="Status"
          value={props.statusFilter}
          options={STATUS_FILTERS}
          onChange={props.onStatusFilterChange}
        />
        <FilterPills
          label="Role"
          value={props.roleFilter}
          options={ROLE_FILTERS}
          onChange={props.onRoleFilterChange}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={props.onRefreshClick}
          disabled={props.loading}
          aria-label="Refresh users list"
        >
          <RefreshCw className={cn(props.loading && 'animate-spin')} />
        </Button>
        <ExportButton queryString={props.queryString} fetchWithAuth={props.fetchWithAuth} />
        <Button asChild variant="outline" size="sm">
          <Link href="/users/import">
            <Upload className="size-4" />
            Import
          </Link>
        </Button>
        <Button type="button" onClick={props.onInviteClick}>
          <UserPlus className="size-4" />
          Invite user
        </Button>
      </div>
    </div>
  );
}

interface FilterPillsProps<T extends string> {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (next: T) => void;
}

function FilterPills<T extends string>(props: FilterPillsProps<T>) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">
        {props.label}
      </span>
      <div className="flex rounded-md border border-border p-0.5">
        {props.options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => props.onChange(opt.value)}
            className={cn(
              'rounded px-2 py-1 text-xs transition-colors',
              opt.value === props.value
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface RowActionsProps {
  user: AdminUserRow;
  onView: () => void;
  onEdit: () => void;
  onForceLogout: () => void;
  onToggleStatus: () => void;
  onResetPassword: () => void;
  onDelete: () => void;
}

function RowActions(props: RowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Actions for ${props.user.name}`}
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenuLabel>{props.user.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={props.onView}>View details</DropdownMenuItem>
        <DropdownMenuItem onSelect={props.onEdit}>Edit user</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={props.onResetPassword}>Send password reset</DropdownMenuItem>
        <DropdownMenuItem onSelect={props.onForceLogout}>Force logout</DropdownMenuItem>
        <DropdownMenuItem onSelect={props.onToggleStatus}>
          {props.user.status === 'suspended' ? 'Activate' : 'Suspend'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={props.onDelete}>
          Delete user…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NameAvatar({ user }: { user: AdminUserRow }) {
  if (user.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatars are user-uploaded; next/image adds optimisation pipeline overhead for a small drawer asset.
      <img
        src={user.avatarUrl}
        alt=""
        className="size-7 rounded-full border border-border object-cover"
      />
    );
  }
  const initials = user.name
    .split(/\s+/)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .filter(Boolean)
    .slice(0, 2)
    .join('');
  return (
    <span className="flex size-7 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-medium">
      {initials || '??'}
    </span>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatRelative(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffSec = (Date.now() - d.getTime()) / 1000;
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return formatDate(iso);
}
