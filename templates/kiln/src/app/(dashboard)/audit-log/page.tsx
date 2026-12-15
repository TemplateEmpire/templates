'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '@/components/ui/badge';

interface AuditEntry {
  id: string;
  userId: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}

export default function AuditLogPage() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const limit = 25;

  const loadAuditLog = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;

    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (query) params.set('q', query);
      if (actionFilter) params.set('action', actionFilter);

      const res = await fetchWithAuth(`/api/audit-logs?${params}`);
      if (res.status === 401) { await logout(); return; }
      if (res.status === 403) { setError('You do not have permission to view the audit log'); setLoading(false); return; }
      if (res.ok) {
        const d = (await res.json()).data;
        setEntries(d.items);
        setTotal(d.meta.total);
      } else {
        setError('Failed to load audit log');
      }
    } catch {
      setError('Failed to load audit log');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, page, query, actionFilter, fetchWithAuth, logout]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated list load: effect re-runs on retryCount/filter change; loadAuditLog is a stable useCallback.
    loadAuditLog();
  }, [loadAuditLog, retryCount]);

  if (loading || authLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error}</p>
        <button
          onClick={() => setRetryCount((c) => c + 1)}
          className="mt-4 text-sm text-primary hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <h1 className="font-display text-2xl tracking-tight">
          Audit Log
        </h1>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setQuery(queryInput.trim());
              setPage(1);
            }}
          >
            <input
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
              className="w-full rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-foreground sm:w-64"
              aria-label="Search audit log"
              placeholder="Search action, entity, or IP"
            />
            <button
              type="submit"
              className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted"
            >
              Search
            </button>
          </form>
          <select
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-foreground"
            aria-label="Filter by action"
          >
            <option value="">All actions</option>
            <option value="user.login">Login</option>
            <option value="user.logout">Logout</option>
            <option value="user.register">Register</option>
            <option value="user.profile.update">Profile Update</option>
            <option value="user.email.change">Email Change</option>
            <option value="user.delete">Account Deletion</option>
            <option value="api_key.created">API Key Created</option>
            <option value="api_key.revoked">API Key Revoked</option>
            <option value="webhook.created">Webhook Created</option>
            <option value="webhook.deleted">Webhook Deleted</option>
          </select>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="space-y-2 md:hidden">
        {entries.map((e) => (
          <div key={e.id} className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="font-mono text-xs">
                {e.action}
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">
                {new Date(e.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {e.entityType ? (
                  <span className="font-mono">
                    {e.entityType}
                    {e.entityId && <span className="text-muted-foreground/60">/{e.entityId.slice(0, 8)}</span>}
                  </span>
                ) : '-'}
              </span>
              <span className="font-mono">{e.ipAddress ?? '-'}</span>
            </div>
          </div>
        ))}
        {entries.length === 0 && (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {actionFilter ? 'No entries match this filter.' : 'No audit log entries.'}
          </p>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Time</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Action</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Entity</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">IP</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-b border-border/50 last:border-b-0">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                  {new Date(e.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className="font-mono text-xs">
                    {e.action}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {e.entityType && (
                    <span className="font-mono text-xs">
                      {e.entityType}
                      {e.entityId && <span className="text-muted-foreground/60">/{e.entityId.slice(0, 8)}</span>}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {e.ipAddress ?? '-'}
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                  {actionFilter ? 'No entries match this filter.' : 'No audit log entries.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {total} entries &middot; Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border border-border px-3 py-1 text-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-md border border-border px-3 py-1 text-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
