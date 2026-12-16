import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { SprintKpis } from "@/components/app/sprint-kpis";
import { KanbanBoard } from "@/components/app/kanban-board";
import { ActivityFeed } from "@/components/app/activity-feed";
import { WorkloadChart } from "@/components/app/workload-chart";
import { SPRINT_KPIS, CURRENT_SPRINT, ACTIVITY, TEAM, ISSUES } from "@/lib/mock-data";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

export const metadata: Metadata = {
  title: "Dashboard | Orbit",
  description: "Overview of your sprint, team workload, and recent activity.",
};

const KPI_DATA = [
  {
    label: "Open issues",
    value: SPRINT_KPIS.openIssues,
    sub: "across all projects",
  },
  {
    label: "In progress",
    value: SPRINT_KPIS.inProgress,
    sub: `of ${ISSUES.length} total`,
  },
  {
    label: "Completed",
    value: SPRINT_KPIS.completedThisSprint,
    sub: "this sprint",
  },
  {
    label: "Velocity",
    value: SPRINT_KPIS.velocityPoints,
    sub: "story points",
  },
];

export default function DashboardPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1400px] mx-auto">
        {/* Page header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Dashboard</h1>
            <span className="text-xs text-[var(--text-tertiary)]">
              {CURRENT_SPRINT.name} · {CURRENT_SPRINT.startDate} → {CURRENT_SPRINT.endDate}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Welcome back, Wei. Here&apos;s what&apos;s happening.
          </p>
        </div>

        {/* KPIs */}
        <div className="mb-7">
          <SprintKpis kpis={KPI_DATA} />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Kanban – current sprint (in-progress + in-review) */}
          <div className="xl:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Active work</h2>
              <a href="/app/kanban/" className="text-xs text-[var(--brand-accent-text)] underline underline-offset-2">
                View full board →
              </a>
            </div>
            <KanbanBoard filter={["in-progress", "in-review"]} compact />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-5">
            {/* Activity feed */}
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Recent activity</h2>
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
                <ActivityFeed events={ACTIVITY} />
              </div>
            </div>

            {/* Workload */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Team workload</h2>
                <a href="/app/workload/" className="text-xs text-[var(--brand-accent-text)] underline underline-offset-2">
                  Details →
                </a>
              </div>
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
                <WorkloadChart members={TEAM} />
              </div>
            </div>

            <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
