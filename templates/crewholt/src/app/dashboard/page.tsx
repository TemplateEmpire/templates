import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { LeaveItem } from "@/components/dashboard/leave-item";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";
import { HEADCOUNT, employees, leaveRequests, reviewCycles } from "@/lib/mock-data";

export const metadata: Metadata = { title: "People Dashboard" };

const KPIS = [
  {
    label: "Total employees",
    value: HEADCOUNT,
    sub: "across 8 departments",
    trend: "up" as const,
    trendLabel: "+3 this quarter",
    icon: "Users",
  },
  {
    label: "New hires this month",
    value: 4,
    sub: "vs 3 last month",
    trend: "up" as const,
    trendLabel: "+1 vs prev. month",
    icon: "UserPlus",
    accentColor: "var(--brand-coral)",
  },
  {
    label: "Leave requests",
    value: 5,
    sub: "2 pending approval",
    trend: "flat" as const,
    trendLabel: "same as last month",
    icon: "CalendarDays",
    accentColor: "var(--status-away)",
  },
  {
    label: "Active review cycles",
    value: 1,
    sub: "Q1 2026, 62% complete",
    trend: "flat" as const,
    trendLabel: "on track",
    icon: "BarChart3",
    accentColor: "var(--status-active)",
  },
];

const RECENT_HIRES = employees.slice(0, 4);

export default function DashboardPage() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          People Dashboard
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Overview of your organisation, updated in real time.
        </p>
      </div>

      {/* KPI grid */}
      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">Key metrics</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-8">
          {KPIS.map((kpi) => (
            <KpiCard key={kpi.label} {...kpi} />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent hires */}
        <section
          className="panel"
          aria-labelledby="recent-hires-heading"
        >
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h2
              id="recent-hires-heading"
              className="text-sm font-semibold text-(--text-primary)"
            >
              Recent Hires
            </h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/directory/">
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <ul className="divide-y divide-(--border-default)">
            {RECENT_HIRES.map((emp) => (
              <li
                key={emp.id}
                className="flex items-center gap-3 px-5 py-3 hover:bg-(--bg-elevated) transition-colors"
              >
                <Avatar
                  name={emp.name}
                  color={emp.avatarColor}
                  status={emp.status}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-(--text-primary) truncate">
                    {emp.name}
                  </p>
                  <p className="text-xs text-(--text-tertiary) truncate">
                    {emp.role}
                  </p>
                </div>
                <Badge variant="default">{emp.department}</Badge>
              </li>
            ))}
          </ul>
        </section>

        {/* Leave requests */}
        <section
          className="panel"
          aria-labelledby="leave-heading"
        >
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h2
              id="leave-heading"
              className="text-sm font-semibold text-(--text-primary)"
            >
              Leave Requests
            </h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/leave/">
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <ul className="divide-y divide-(--border-default)">
            {leaveRequests.slice(0, 4).map((lr) => (
              <LeaveItem key={lr.id} leave={lr} />
            ))}
          </ul>
        </section>
      </div>

      {/* Review cycles strip */}
      <section className="mt-6 panel p-5" aria-labelledby="cycles-heading">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="cycles-heading"
            className="text-sm font-semibold text-(--text-primary)"
          >
            Review Cycles
          </h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/performance/">
              View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          {reviewCycles.map((cycle) => (
            <div key={cycle.id} className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-(--text-primary) truncate">
                    {cycle.title}
                  </p>
                  <span className="text-xs text-(--text-tertiary) shrink-0 ml-3">
                    {cycle.completionRate}%
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full bg-(--bg-elevated) overflow-hidden"
                  role="progressbar"
                  aria-label={`${cycle.completionRate}% complete`}
                  aria-valuenow={cycle.completionRate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-(--brand-rose) transition-all duration-700"
                    style={{ width: `${cycle.completionRate}%` }}
                  />
                </div>
              </div>
              <Badge
                variant={
                  cycle.status === "in-progress"
                    ? "pending"
                    : cycle.status === "complete"
                    ? "active"
                    : "default"
                }
                className="capitalize shrink-0"
              >
                {cycle.status}
              </Badge>
            </div>
          ))}
        </div>
      </section>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
