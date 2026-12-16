import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { StatusBadge } from "@/components/app/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { CURRENT_SPRINT, ISSUES, TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Sprint Planning | Orbit",
  description: "Plan sprints, assign capacity, and groom the backlog.",
};

const PAST_SPRINTS = [
  { name: "Sprint 7", dates: "Apr 28 - May 9", totalPts: 52, completedPts: 48, issues: 14 },
  { name: "Sprint 6", dates: "Apr 14 - Apr 25", totalPts: 45, completedPts: 42, issues: 12 },
  { name: "Sprint 5", dates: "Mar 31 - Apr 11", totalPts: 50, completedPts: 38, issues: 15 },
  { name: "Sprint 4", dates: "Mar 17 - Mar 28", totalPts: 48, completedPts: 44, issues: 13 },
];

const backlogIssues = ISSUES.filter((i) => i.status === "backlog" || i.status === "todo");

export default function SprintsPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Sprint Planning</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Plan capacity, groom the backlog, and track sprint history.</p>
          </div>
          <button className="rounded-lg bg-[var(--brand-accent-solid)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-accent-hover)] transition-colors">
            New sprint
          </button>
        </div>

        {/* Current sprint */}
        <div className="rounded-xl border border-[var(--brand-accent-solid)]/30 bg-[var(--brand-accent-subtle)] p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">{CURRENT_SPRINT.name} (Current)</h2>
              <p className="text-[11px] text-[var(--text-tertiary)]">{CURRENT_SPRINT.startDate} → {CURRENT_SPRINT.endDate}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-[var(--text-primary)]">{CURRENT_SPRINT.completedPoints}/{CURRENT_SPRINT.totalPoints}p</p>
              <p className="text-[10px] text-[var(--text-tertiary)]">{Math.round((CURRENT_SPRINT.completedPoints / CURRENT_SPRINT.totalPoints) * 100)}% complete</p>
            </div>
          </div>
          <Progress value={Math.round((CURRENT_SPRINT.completedPoints / CURRENT_SPRINT.totalPoints) * 100)} size="sm" />

          {/* Team capacity */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {TEAM.map((m) => {
              const assigned = ISSUES.filter((i) => i.assigneeId === m.id && CURRENT_SPRINT.issueIds.includes(i.id))
                .reduce((sum, i) => sum + i.storyPoints, 0);
              return (
                <div key={m.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
                  <Avatar initials={m.initials} color={m.avatarColor} size="sm" className="mx-auto mb-2" />
                  <p className="text-[10px] font-medium text-[var(--text-primary)] truncate">{m.name.split(" ")[0]}</p>
                  <p className="text-[10px] text-[var(--text-tertiary)]">{assigned}/{m.capacity}p</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Backlog for planning */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] mb-6">
          <div className="px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Backlog & Todo <span className="text-[var(--text-tertiary)] font-normal ml-1">{backlogIssues.length}</span>
            </h2>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {backlogIssues.map((issue) => {
              const assignee = TEAM.find((m) => m.id === issue.assigneeId);
              return (
                <div key={issue.id} className="flex items-center gap-3 px-5 py-3 hover:bg-[var(--bg-elevated)] transition-colors">
                  <span className="text-[10px] font-mono text-[var(--text-tertiary)] w-16 shrink-0">{issue.identifier}</span>
                  <span className="text-xs text-[var(--text-secondary)] flex-1 truncate">{issue.title}</span>
                  <StatusBadge status={issue.status} size="sm" />
                  {assignee && <Avatar initials={assignee.initials} color={assignee.avatarColor} size="xs" />}
                  <span className="text-[10px] text-[var(--text-tertiary)] w-8 text-right">{issue.storyPoints}p</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Past sprints */}
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Sprint history</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PAST_SPRINTS.map((s) => (
            <div key={s.name} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[var(--text-primary)]">{s.name}</h3>
                <span className="text-[10px] text-[var(--text-tertiary)]">{s.dates}</span>
              </div>
              <Progress value={Math.round((s.completedPts / s.totalPts) * 100)} size="sm" variant="teal" />
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-[var(--text-tertiary)]">{s.completedPts}/{s.totalPts} points</span>
                <span className="text-[10px] text-[var(--text-tertiary)]">{s.issues} issues</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
