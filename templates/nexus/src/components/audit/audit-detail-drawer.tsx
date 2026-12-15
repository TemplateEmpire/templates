'use client';

/**
 * `AuditDetailDrawer` — side panel showing a single audit-log entry, with
 * either the diff view (when details has `from`/`to`) or the JSON tree
 * (otherwise) (Phase 4 B5).
 *
 * Reuses the shadcn Dialog primitive for parity with `UserDetailDrawer`.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ActivityTimeline } from '@/components/activity/ActivityTimeline';
import { DiffView, isDiffShape } from './diff-view';
import { JsonTree } from './json-tree';
import type { AdminAuditLogRow } from './types';

export interface AuditDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Either a fully-loaded row or a row id; if id-only, the drawer fetches. */
  entryId: string | null;
  /** Optional optimistic data — avoids a second fetch when the row was clicked. */
  initialEntry?: AdminAuditLogRow | null;
  fetchWithAuth: (input: string, init?: RequestInit) => Promise<Response>;
}

/** Known entity types that link to an in-app detail view. */
const LINKABLE_ENTITY_TYPES: ReadonlySet<string> = new Set([
  'user',
  'users',
]);

function entityHref(entityType: string, entityId: string): string | null {
  if (entityType === 'user' || entityType === 'users') {
    return `/users/${entityId}`;
  }
  return null;
}

export function AuditDetailDrawer(props: AuditDetailDrawerProps) {
  const { open, onOpenChange, entryId, initialEntry, fetchWithAuth } = props;
  const [entry, setEntry] = useState<AdminAuditLogRow | null>(initialEntry ?? null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !entryId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- close-reset pattern: clear stale data when the drawer is dismissed.
      setEntry(initialEntry ?? null);
      setError(null);
      return;
    }
    if (initialEntry && initialEntry.id === entryId) {
      setEntry(initialEntry);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchWithAuth(`/api/admin/audit-log/${entryId}`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setError('Failed to load entry');
          return;
        }
        const json = (await res.json()) as { data: { entry: AdminAuditLogRow } };
        setEntry(json.data.entry);
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load entry');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, entryId, initialEntry, fetchWithAuth]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : !entry ? (
          <p className="text-sm text-muted-foreground">
            {loading ? 'Loading entry…' : 'No entry selected.'}
          </p>
        ) : (
          <DrawerBody entry={entry} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DrawerBody({ entry }: { entry: AdminAuditLogRow }) {
  const link = entry.entityType && entry.entityId
    ? entityHref(entry.entityType, entry.entityId)
    : null;
  const showDiff = isDiffShape(entry.details);

  return (
    <>
      <DialogTitle className="font-mono text-base break-all">
        {entry.action}
      </DialogTitle>
      <DialogDescription>
        <time dateTime={entry.createdAt} title={entry.createdAt}>
          {new Date(entry.createdAt).toLocaleString()}
        </time>
        {' · '}
        {entry.userName ? (
          entry.userId ? (
            <Link href={`/users/${entry.userId}`} className="underline">
              {entry.userName}
            </Link>
          ) : (
            entry.userName
          )
        ) : (
          <span className="italic">System</span>
        )}
      </DialogDescription>

      <div className="mt-4 space-y-6 max-h-[70vh] overflow-y-auto pr-1">
        {entry.entityType ? (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Entity
            </h3>
            <div className="rounded border border-border/60 bg-card/50 p-3 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono">
                  {entry.entityType}
                </Badge>
                {entry.entityId ? (
                  link ? (
                    <Link
                      href={link}
                      className="font-mono text-xs underline text-foreground"
                    >
                      {entry.entityId.slice(0, 8)}…
                    </Link>
                  ) : (
                    <span className="font-mono text-xs text-muted-foreground">
                      {entry.entityId}
                    </span>
                  )
                ) : null}
                {entry.entityType && entry.entityId && LINKABLE_ENTITY_TYPES.has(entry.entityType) ? (
                  <Link
                    href={`/audit-log?entityType=${encodeURIComponent(entry.entityType)}&entityId=${encodeURIComponent(entry.entityId)}`}
                    className="ml-auto text-xs underline text-muted-foreground hover:text-foreground"
                  >
                    View full audit history
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {(entry.ipAddress || entry.userAgent) ? (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Request
            </h3>
            <dl className="space-y-1 text-xs">
              {entry.ipAddress ? (
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">IP</dt>
                  <dd className="font-mono">{entry.ipAddress}</dd>
                </div>
              ) : null}
              {entry.userAgent ? (
                <div className="flex gap-2">
                  <dt className="text-muted-foreground">UA</dt>
                  <dd className="font-mono break-all">{entry.userAgent}</dd>
                </div>
              ) : null}
            </dl>
          </section>
        ) : null}

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {showDiff ? 'Change' : 'Details'}
          </h3>
          {entry.details === null ? (
            <p className="text-xs text-muted-foreground italic">
              No details recorded.
            </p>
          ) : showDiff ? (
            <DiffView
              from={(entry.details as { from: unknown; to: unknown }).from}
              to={(entry.details as { from: unknown; to: unknown }).to}
            />
          ) : (
            <div className="rounded border border-border/60 bg-card/50 p-3 overflow-x-auto">
              <JsonTree value={entry.details} initiallyExpanded />
            </div>
          )}
        </section>

        {entry.entityType && entry.entityId ? (
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Other recent activity on this entity
            </h3>
            <ActivityTimeline
              entityType={entry.entityType}
              entityId={entry.entityId}
              limit={10}
              liveUpdates={false}
            />
          </section>
        ) : null}
      </div>
    </>
  );
}
