'use client';

/**
 * `UserDetailDrawer` — side panel showing profile, login activity, and
 * active sessions for a single user (Phase 4 B2).
 *
 * Reuses the shadcn Dialog primitive with a right-anchored layout so we keep
 * the dependency surface flat (no separate Sheet primitive). On mobile the
 * dialog falls back to centred / full-height layout.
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
import { Button } from '@/components/ui/button';
import { LoginActivityTimeline } from './login-activity-timeline';
import { StatusBadge } from './status-badge';
import type { AdminSessionRow, AdminUserRow } from './types';

export interface UserDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AdminUserRow | null;
  fetchWithAuth: (input: string, init?: RequestInit) => Promise<Response>;
}

export function UserDetailDrawer(props: UserDetailDrawerProps) {
  const { open, onOpenChange, user, fetchWithAuth } = props;
  const [sessions, setSessions] = useState<AdminSessionRow[] | null>(null);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [actionInFlight, setActionInFlight] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!open || !user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- close-reset pattern: clear stale data when the drawer is dismissed.
      setSessions(null);
      setSessionsError(null);
      return;
    }
    let cancelled = false;
    setSessions(null);
    setSessionsError(null);

    fetchWithAuth(`/api/admin/users/${user.id}/sessions`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setSessionsError('Failed to load sessions');
          return;
        }
        const json = (await res.json()) as { data: { items: AdminSessionRow[] } };
        setSessions(json.data.items);
      })
      .catch(() => {
        if (!cancelled) setSessionsError('Failed to load sessions');
      });

    return () => {
      cancelled = true;
    };
  }, [open, user, fetchWithAuth, refreshKey]);

  async function handleForceLogoutAll(): Promise<void> {
    if (!user) return;
    setActionInFlight('force-logout-all');
    try {
      const res = await fetchWithAuth(`/api/admin/users/${user.id}/force-logout`, {
        method: 'POST',
      });
      if (res.ok) {
        setRefreshKey((k) => k + 1);
      }
    } finally {
      setActionInFlight(null);
    }
  }

  async function handleRevokeOne(sessionId: string): Promise<void> {
    if (!user) return;
    setActionInFlight(`revoke-${sessionId}`);
    try {
      const res = await fetchWithAuth(
        `/api/admin/users/${user.id}/sessions/${sessionId}`,
        { method: 'DELETE' },
      );
      if (res.ok) {
        setRefreshKey((k) => k + 1);
      }
    } finally {
      setActionInFlight(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        {user ? (
          <>
            <div className="flex items-start gap-4">
              <Avatar user={user} />
              <div className="flex-1 min-w-0">
                <DialogTitle className="truncate text-xl">{user.name}</DialogTitle>
                <DialogDescription className="truncate">{user.email}</DialogDescription>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant="outline">{user.role}</Badge>
                  <StatusBadge status={user.status} />
                  {user.emailVerified ? (
                    <Badge variant="outline" className="border-status-success/40 text-status-success">
                      Email verified
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-warning/40 text-warning">
                      Email unverified
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-6 max-h-[70vh] overflow-y-auto pr-1">
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Active sessions</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleForceLogoutAll}
                    disabled={
                      actionInFlight === 'force-logout-all' ||
                      sessions === null ||
                      sessions.length === 0
                    }
                  >
                    {actionInFlight === 'force-logout-all' ? 'Revoking…' : 'Force logout all'}
                  </Button>
                </div>
                {sessionsError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {sessionsError}
                  </p>
                ) : sessions === null ? (
                  <p className="text-sm text-muted-foreground">Loading sessions…</p>
                ) : sessions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No active sessions.</p>
                ) : (
                  <ul className="space-y-2">
                    {sessions.map((session) => (
                      <li
                        key={session.id}
                        className="flex items-center justify-between gap-3 rounded border border-border/60 bg-card/50 px-3 py-2 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate">
                            {session.userAgent ?? 'Unknown client'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {session.ipAddress ?? 'Unknown IP'} · created{' '}
                            {formatRelative(session.createdAt)}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleRevokeOne(session.id)}
                          disabled={actionInFlight === `revoke-${session.id}`}
                        >
                          Revoke
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Login activity</h3>
                  <Link
                    href={`/audit-log?entityType=user&entityId=${encodeURIComponent(user.id)}`}
                    className="text-xs text-muted-foreground hover:text-foreground underline"
                  >
                    View full audit history
                  </Link>
                </div>
                <LoginActivityTimeline
                  userId={user.id}
                  fetchWithAuth={fetchWithAuth}
                  refreshKey={refreshKey}
                />
              </section>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function Avatar({ user }: { user: AdminUserRow }) {
  if (user.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatars are user-uploaded; next/image adds optimisation pipeline overhead for a small drawer asset.
      <img
        src={user.avatarUrl}
        alt=""
        className="size-12 rounded-full border border-border object-cover"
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
    <div className="flex size-12 items-center justify-center rounded-full border border-border bg-muted text-sm font-medium">
      {initials || '??'}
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
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}
