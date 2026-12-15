'use client';

/**
 * `RolesAdmin` — read-only role + permission matrix viewer for /roles
 * (Phase 4 B2). At TL tier the matrix is non-editable; the "Read permissions"
 * affordance opens a modal that shows which permissions each role has but
 * keeps the checkboxes disabled. TP02 layers a writable matrix on top of the
 * same data shape.
 */
import { useEffect, useState } from 'react';
import { Lock, ShieldCheck, Users as UsersIcon } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { AdminRolesResponse } from './types';

type RolesPayload = AdminRolesResponse['data'];

export function RolesAdmin() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [data, setData] = useState<RolesPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- auth-gated initial load pattern: clear prior error before re-fetching.
    setError(null);

    fetchWithAuth('/api/admin/roles')
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 403) {
          setError('You do not have permission to view roles.');
          return;
        }
        if (!res.ok) {
          setError('Failed to load roles.');
          return;
        }
        const json = (await res.json()) as AdminRolesResponse;
        setData(json.data);
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load roles.');
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  if (error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground">Loading roles…</p>;
  }

  const activeRole = data.roles.find((r) => r.id === activeRoleId) ?? null;

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-warning/30 bg-warning/5 p-4 text-sm">
        <p className="flex items-center gap-2 font-medium text-warning">
          <Lock className="size-4" /> System roles are read-only
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Custom role authoring + a writable permission matrix ship with Pro (TP02).
          Enterprise (TX02) adds SCIM provisioning and ABAC policies.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {data.roles.map((role) => (
          <Card key={role.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="size-4" />
                  {role.label}
                </CardTitle>
                {role.isSystem && (
                  <Badge variant="outline" className="border-status-info/40 text-status-info">
                    System
                  </Badge>
                )}
              </div>
              <CardDescription>{role.description ?? 'Predefined role'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <UsersIcon className="size-3.5" />
                <span>
                  {role.userCount} {role.userCount === 1 ? 'user' : 'users'} assigned
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {role.permissions.length} permissions
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveRoleId(role.id)}
              >
                Read permissions
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={activeRole !== null}
        onOpenChange={(o) => {
          if (!o) setActiveRoleId(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          {activeRole ? (
            <>
              <DialogHeader>
                <DialogTitle>{activeRole.label} permissions</DialogTitle>
                <DialogDescription>
                  {activeRole.description ?? 'Predefined role'} ·{' '}
                  {activeRole.permissions.length} permissions
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 max-h-[60vh] space-y-4 overflow-y-auto pr-1">
                {Object.entries(data.permissionsByGroup).map(([group, perms]) => {
                  const grantedSlugs = new Set(activeRole.permissions.map((p) => p.slug));
                  return (
                    <section key={group}>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {group}
                      </h4>
                      <ul className="space-y-1.5">
                        {perms.map((perm) => (
                          <li
                            key={perm.id}
                            className="flex items-center gap-2 text-sm"
                          >
                            <input
                              type="checkbox"
                              checked={grantedSlugs.has(perm.slug)}
                              disabled
                              className="size-4 rounded border-border accent-primary"
                              aria-label={perm.label}
                            />
                            <span className="font-medium">{perm.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {perm.slug}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Custom roles + permission editing available in Pro tier.
              </p>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
