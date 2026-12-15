'use client';

import Link from 'next/link';
import { Key, Settings, Bell, Users } from 'lucide-react';

interface UserSummary {
  workspace: { role: string; activeUsers: number };
  apiKeyCount: number;
  recentActivity: { id: string; action: string; entityType: string | null; createdAt: string }[];
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

interface UserDashboardProps {
  userName: string;
  summary: UserSummary | null;
}

export function UserDashboard({ userName, summary }: UserDashboardProps) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl tracking-tight">
          Welcome back, {userName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s an overview of your admin workspace.
        </p>
      </div>

      {/* Stats row */}
      <div className="flex flex-wrap items-start gap-8 border-b border-border pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Role</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{summary?.workspace.role ?? 'user'}</p>
          <p className="mt-1 text-xs text-muted-foreground">Current permission level</p>
        </div>
        <div className="hidden h-14 w-px bg-border lg:block" />
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">API Keys</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{summary?.apiKeyCount ?? 0}</p>
          <p className="mt-1 text-xs text-muted-foreground">Active keys</p>
        </div>
        <div className="hidden h-14 w-px bg-border lg:block" />
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Active Users</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{summary?.workspace.activeUsers ?? 0}</p>
          <p className="mt-1 text-xs text-muted-foreground">Not deleted</p>
        </div>
        <div className="hidden h-14 w-px bg-border lg:block" />
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Activity</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{summary?.recentActivity.length ?? 0}</p>
          <p className="mt-1 text-xs text-muted-foreground">Recent events</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        {[
          { href: '/settings', icon: Settings, label: 'Account Settings' },
          { href: '/users', icon: Users, label: 'Manage Users' },
          { href: '/settings?tab=integrations', icon: Key, label: 'API Keys' },
          { href: '/settings?tab=notifications', icon: Bell, label: 'Notifications' },
        ].map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
      </div>

      {/* Recent activity */}
      {summary && summary.recentActivity.length > 0 && (
        <div>
          <h2 className="mb-4 text-sm font-medium text-muted-foreground">Recent Activity</h2>
          <div className="space-y-0 rounded-xl border border-border bg-card">
            {summary.recentActivity.map((a) => (
              <div
                key={a.id}
                className="flex items-start gap-3 border-b border-border/50 px-4 py-3 last:border-b-0"
              >
                <span className="shrink-0 pt-0.5 font-mono text-xs text-muted-foreground">
                  {timeAgo(a.createdAt)}
                </span>
                <span className="font-mono text-xs text-primary">
                  {a.action}
                </span>
                {a.entityType && (
                  <span className="text-xs text-foreground">{a.entityType}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
