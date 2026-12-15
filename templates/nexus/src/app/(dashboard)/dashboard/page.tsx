'use client';

/**
 * /dashboard - role-aware shell.
 *
 * Admin role -> Nexus command-center grid (`<AdminDashboard>`).
 * Other roles -> access-scoped Nexus overview, not the inherited SaaS Starter summary.
 *
 * Phase 4 B6 replaced the admin branch entirely. The /api/dashboard/{metrics,
 * chart,activity,summary} endpoints remain in place for the user view.
 * Admin widgets fetch their own data via /api/admin/dashboard/* and own
 * their loading + polling lifecycles.
 */
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';

interface UserProfile {
  name: string;
  email: string;
  role: string;
}

function AccessScopedDashboard({ user }: { user: UserProfile }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="rounded-xl border border-border bg-card p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Nexus access scope
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-foreground">
          Security workspace pending elevated access
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {user.name || user.email} is signed in with the {user.role} role. The
          command centre is reserved for administrators so RBAC, audit review,
          and system-health controls stay protected.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            ['Current role', user.role],
            ['Admin surfaces', 'Restricted'],
            ['Next step', 'Request access'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {label}
              </p>
              <p className="mt-2 font-display text-xl font-semibold text-foreground">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <aside className="rounded-xl border border-border bg-card p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Protected modules
        </p>
        <div className="mt-4 space-y-3 text-sm text-muted-foreground">
          {[
            'User directory and role assignment',
            'Security audit timeline',
            'System health and storage checks',
            'Integration and webhook oversight',
          ].map((item) => (
            <div key={item} className="rounded-lg border border-border bg-background/60 p-3">
              {item}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default function DashboardPage() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;

    async function load() {
      try {
        setError(null);
        const profileRes = await fetchWithAuth('/api/users/me');
        if (cancelled) return;
        if (profileRes.status === 401) {
          await logout();
          return;
        }
        if (!profileRes.ok) {
          setError('Failed to load dashboard');
          return;
        }
        const profile = (await profileRes.json()).data as UserProfile;
        setUserProfile(profile);
      } catch {
        if (!cancelled) setError('Failed to load dashboard');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, fetchWithAuth, logout]);

  if (loading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="flex gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 w-40 animate-pulse rounded bg-muted" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!userProfile) {
    return null;
  }

  if (userProfile.role !== 'admin') {
    return <AccessScopedDashboard user={userProfile} />;
  }

  return <AdminDashboard />;
}
