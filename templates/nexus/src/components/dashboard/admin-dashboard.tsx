'use client';

/**
 * AdminDashboard — command-center grid.
 *
 * Replaces the inherited SaaS Starter SaaS-Starter "marketing dashboard" with a
 * dense, operational layout intended for the admin paradigm:
 *   Row 1 │ SystemMetrics × 4 ──────────────── │ HealthStatus
 *   Row 2 │ ActivityChart (full width)
 *   Row 3 │ RecentActivity ───── │ ActionBreakdown
 *
 * Each child component owns its own data fetching + polling. The dashboard
 * page only resolves authenticated admin role and mounts these widgets.
 *
 * Density notes: uniform vertical rhythm, no rounded gradient
 * cards stacked at varying spans, monospace numerics, tight spacing.
 */
import Link from 'next/link';
import { BarChart3, Users, ScrollText, Settings } from 'lucide-react';
import { SystemMetrics } from './system-metrics';
import { HealthStatus } from './health-status';
import { ActivityChart } from './activity-chart';
import { ActionBreakdown } from './action-breakdown';
import { RecentActivity } from './recent-activity';

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Header strip */}
      <header className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="font-display text-2xl tracking-tight">
            Command center
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Live system telemetry, audit activity, and dependency health.
          </p>
        </div>
        <nav aria-label="Dashboard quick actions" className="flex flex-wrap gap-1.5">
          {[
            { href: '/users', icon: Users, label: 'Users' },
            { href: '/analytics', icon: BarChart3, label: 'Analytics' },
            { href: '/audit-log', icon: ScrollText, label: 'Audit log' },
            { href: '/settings', icon: Settings, label: 'Settings' },
          ].map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Icon className="size-3.5" />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Row 1 — KPI strip + health */}
      <section
        className="grid gap-4 lg:grid-cols-[1fr_minmax(220px,260px)]"
        aria-label="System overview"
      >
        <SystemMetrics />
        <HealthStatus />
      </section>

      {/* Row 2 — Activity trend (hero chart, full width) */}
      <section
        className="rounded-md border border-border bg-card/40 p-4"
        aria-label="Activity over time"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            Audit events · last 30 days
          </h2>
          <Link
            href="/audit-log"
            className="text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            All events →
          </Link>
        </div>
        <ActivityChart days={30} />
      </section>

      {/* Row 3 — Recent activity feed + action breakdown */}
      <section
        className="grid gap-4 lg:grid-cols-2"
        aria-label="Activity detail"
      >
        <div className="rounded-md border border-border bg-card/40">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              Recent activity
            </h2>
            <span className="text-[10px] text-muted-foreground">live · 30s</span>
          </div>
          <RecentActivity limit={10} />
        </div>
        <div className="rounded-md border border-border bg-card/40">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              Top actions · last 7 days
            </h2>
            <Link
              href="/audit-log"
              className="text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Filter →
            </Link>
          </div>
          <div className="p-3">
            <ActionBreakdown days={7} />
          </div>
        </div>
      </section>
    </div>
  );
}
