'use client';

/**
 * SecurityCommandCenter — Phase 4 B7.
 *
 * Self-scoped /security view: Active Sessions, Recent Login Activity,
 * Password Policy summary. No admin permission required — the underlying
 * endpoints all WHERE-clause-scope to session.userId.
 */
import { useCallback, useEffect, useState } from 'react';
import { Loader2, Trash2, ShieldAlert, Monitor } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface SelfSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
  current: boolean;
}

interface LoginEvent {
  id: string;
  action: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

interface PasswordPolicy {
  minLength: number;
  requireStrong: boolean;
  failedLoginLockoutThreshold: number;
  sessionMaxIdleMinutes: number;
}

const ACTION_LABEL: Record<string, string> = {
  'user.login': 'Sign-in',
  'user.login_failed': 'Failed sign-in',
  'user.logout': 'Sign-out',
  'user.password.change': 'Password changed',
  'user.password.reset': 'Password reset',
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function SecurityCommandCenter() {
  const { isAuthenticated, isLoading: authLoading, fetchWithAuth } = useAuth();
  const [sessions, setSessions] = useState<SelfSession[] | null>(null);
  const [activity, setActivity] = useState<LoginEvent[] | null>(null);
  const [policy, setPolicy] = useState<PasswordPolicy | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;
    try {
      const [sRes, aRes, pRes] = await Promise.all([
        fetchWithAuth('/api/account/security/sessions'),
        fetchWithAuth('/api/account/security/recent-activity'),
        fetchWithAuth('/api/account/security/policy'),
      ]);
      if (!sRes.ok || !aRes.ok || !pRes.ok) {
        throw new Error('Failed to load security data');
      }
      const [sBody, aBody, pBody] = await Promise.all([
        sRes.json() as Promise<{ data: { items: SelfSession[] } }>,
        aRes.json() as Promise<{ data: { items: LoginEvent[] } }>,
        pRes.json() as Promise<{ data: { policy: PasswordPolicy } }>,
      ]);
      setSessions(sBody.data.items);
      setActivity(aBody.data.items);
      setPolicy(pBody.data.policy);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern: effect triggers only after auth resolves; loadAll is a stable useCallback.
    loadAll();
  }, [loadAll]);

  const handleRevoke = useCallback(
    async (sessionId: string) => {
      try {
        const res = await fetchWithAuth(
          `/api/account/security/sessions/${encodeURIComponent(sessionId)}`,
          { method: 'DELETE' },
        );
        if (!res.ok) throw new Error(`Revoke failed (${res.status})`);
        toast.success('Session revoked');
        // Optimistic — drop from list immediately.
        setSessions((prev) => prev?.filter((s) => s.id !== sessionId) ?? prev);
      } catch (err) {
        toast.error('Revoke failed', { description: (err as Error).message });
      }
    },
    [fetchWithAuth],
  );

  if (error) {
    return (
      <Card className="min-w-0 overflow-hidden">
        <CardHeader>
          <CardTitle>Could not load security data</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!sessions || !activity || !policy) {
    return (
      <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> Loading security…
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Active sessions */}
      <Card className="min-w-0 overflow-hidden lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="size-4" /> Active sessions
          </CardTitle>
          <CardDescription>
            Sessions currently active on your account. Revoke any you don&apos;t
            recognise.
          </CardDescription>
        </CardHeader>
        <CardContent className="min-w-0">
          {sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active sessions.</p>
          ) : (
            <ul className="divide-y divide-border">
              {sessions.map((s) => (
                <li
                  key={s.id}
                  className="grid min-w-0 grid-cols-1 gap-3 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="block min-w-0 max-w-full truncate text-foreground">
                        {s.userAgent ?? 'Unknown device'}
                      </span>
                      {s.current && <Badge variant="secondary">This device</Badge>}
                    </div>
                    <div className="mt-1 break-words text-xs text-muted-foreground">
                      {s.ipAddress ?? 'unknown IP'} · started{' '}
                      {formatDate(s.createdAt)} · expires {formatDate(s.expiresAt)}
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleRevoke(s.id)}
                    disabled={s.current}
                    aria-label={`Revoke session ${s.id}`}
                    className="w-full sm:w-auto"
                  >
                    <Trash2 className="mr-1 size-3.5" /> Revoke
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Recent login activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent login activity</CardTitle>
          <CardDescription>
            Last 10 sign-in / sign-out events for your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="min-w-0">
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent activity.</p>
          ) : (
            <ul className="divide-y divide-border">
              {activity.map((e) => (
                <li
                  key={e.id}
                  className="grid min-w-0 grid-cols-1 gap-1 py-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)] sm:items-baseline sm:gap-2"
                >
                  <span className="text-foreground">
                    {ACTION_LABEL[e.action] ?? e.action}
                  </span>
                  <span className="min-w-0 break-words text-xs text-muted-foreground">
                    {formatDate(e.createdAt)} · {e.ipAddress ?? 'unknown IP'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Password policy */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="size-4" /> Password policy
          </CardTitle>
          <CardDescription>
            Active settings: admins can change these in System Settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <PolicyRow label="Minimum length" value={`${policy.minLength} characters`} />
          <PolicyRow
            label="Strong-password rules"
            value={policy.requireStrong ? 'Required' : 'Not enforced'}
          />
          <PolicyRow
            label="Failed-login lockout"
            value={`${policy.failedLoginLockoutThreshold} attempts`}
          />
          <PolicyRow
            label="Session idle timeout"
            value={`${policy.sessionMaxIdleMinutes} minutes`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function PolicyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <span className="min-w-0 text-muted-foreground">{label}</span>
      <span className="shrink-0 font-mono text-foreground">{value}</span>
    </div>
  );
}
