import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { CURRENT_SPRINT, ISSUES, TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Reports | Orbit",
  description: "Sprint velocity, burndown, cycle time, and team analytics.",
};

const VELOCITY_DATA = [
  { sprint: "S3", planned: 42, completed: 38 },
  { sprint: "S4", planned: 48, completed: 44 },
  { sprint: "S5", planned: 50, completed: 38 },
  { sprint: "S6", planned: 45, completed: 42 },
  { sprint: "S7", planned: 52, completed: 48 },
  { sprint: "S8", planned: CURRENT_SPRINT.totalPoints, completed: CURRENT_SPRINT.completedPoints },
];

const statusCounts = {
  backlog: ISSUES.filter((i) => i.status === "backlog").length,
  todo: ISSUES.filter((i) => i.status === "todo").length,
  "in-progress": ISSUES.filter((i) => i.status === "in-progress").length,
  "in-review": ISSUES.filter((i) => i.status === "in-review").length,
  done: ISSUES.filter((i) => i.status === "done").length,
};

const priorityCounts = {
  urgent: ISSUES.filter((i) => i.priority === "urgent").length,
  high: ISSUES.filter((i) => i.priority === "high").length,
  medium: ISSUES.filter((i) => i.priority === "medium").length,
  low: ISSUES.filter((i) => i.priority === "low").length,
};

export default function ReportsPage() {
  const maxVelocity = Math.max(...VELOCITY_DATA.map((d) => Math.max(d.planned, d.completed)));

  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1200px] mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-bold text-[var(--text-primary)]">Reports & Analytics</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Sprint velocity, issue distribution, and team performance metrics.</p>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Avg velocity", value: `${Math.round(VELOCITY_DATA.reduce((s, d) => s + d.completed, 0) / VELOCITY_DATA.length)}p` },
            { label: "Completion rate", value: `${Math.round((VELOCITY_DATA.reduce((s, d) => s + d.completed, 0) / VELOCITY_DATA.reduce((s, d) => s + d.planned, 0)) * 100)}%` },
            { label: "Open issues", value: `${ISSUES.filter((i) => i.status !== "done" && i.status !== "cancelled").length}` },
            { label: "Team members", value: `${TEAM.length}` },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-center">
              <p className="text-2xl font-bold text-[var(--text-primary)]">{kpi.value}</p>
              <p className="text-[10px] text-[var(--text-tertiary)]">{kpi.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          {/* Velocity chart (CSS bars) */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-4">Sprint velocity</h2>
            <div className="flex items-end gap-3 h-40">
              {VELOCITY_DATA.map((d) => (
                <div key={d.sprint} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex gap-0.5 items-end h-32">
                    <div
                      className="flex-1 rounded-t bg-[var(--brand-accent-solid)]/30"
                      style={{ height: `${(d.planned / maxVelocity) * 100}%` }}
                    />
                    <div
                      className="flex-1 rounded-t bg-[var(--brand-accent-solid)]"
                      style={{ height: `${(d.completed / maxVelocity) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[var(--text-tertiary)]">{d.sprint}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 mt-3 text-[10px] text-[var(--text-tertiary)]">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[var(--brand-accent-solid)]/30" /> Planned</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[var(--brand-accent-solid)]" /> Completed</span>
            </div>
          </div>

          {/* Status distribution */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-4">Issue distribution</h2>
            <div className="space-y-3">
              {Object.entries(statusCounts).map(([status, count]) => (
                <div key={status} className="flex items-center gap-3">
                  <span className="text-xs text-[var(--text-secondary)] w-24 capitalize">{status.replace("-", " ")}</span>
                  <div className="flex-1 h-5 bg-[var(--bg-elevated)] rounded overflow-hidden">
                    <div
                      className="h-full rounded"
                      style={{
                        width: `${(count / ISSUES.length) * 100}%`,
                        backgroundColor: `var(--status-${status})`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[var(--text-primary)] w-6 text-right">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Priority breakdown */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-4">Priority breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(priorityCounts).map(([priority, count]) => (
              <div key={priority} className="rounded-lg bg-[var(--bg-elevated)] p-4 text-center">
                <p className="text-xl font-bold text-[var(--text-primary)]">{count}</p>
                <p className="text-[10px] text-[var(--text-tertiary)] capitalize">{priority}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
