import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { WorkloadChart } from "@/components/app/workload-chart";
import { PriorityBadge } from "@/components/app/priority-badge";
import { StatusBadge } from "@/components/app/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { TEAM, ISSUES, CURRENT_SPRINT } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Workload | Orbit",
  description: "Team workload overview: capacity, utilization, and issue distribution.",
};

export default function WorkloadPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1100px] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Team Workload</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {CURRENT_SPRINT.name} · {CURRENT_SPRINT.startDate} → {CURRENT_SPRINT.endDate}
            </p>
          </div>
          <div role="group" aria-label="Chart legend" className="flex items-center gap-2 text-[11px] text-[var(--text-tertiary)]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--brand-accent-solid)]" aria-hidden="true" /> Assigned
            <span className="h-2.5 w-2.5 rounded-sm bg-severity-error/70 ml-2" aria-hidden="true" /> Over capacity
          </div>
        </div>

        {/* Summary bars */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 mb-6">
          <h2 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-4">
            Capacity overview
          </h2>
          <WorkloadChart members={TEAM} />
        </div>

        {/* Per-member tables */}
        <div className="space-y-4">
          {TEAM.map((member) => {
            const memberIssues = ISSUES.filter((i) => i.assigneeId === member.id);
            if (memberIssues.length === 0) return null;
            return (
              <div key={member.id} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
                {/* Member header */}
                <div className="flex items-center gap-3 px-5 py-3 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
                  <Avatar initials={member.initials} color={member.avatarColor} size="sm" />
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{member.name}</span>
                  <span className="text-[11px] text-[var(--text-tertiary)]">{member.role}</span>
                  <span className="ml-auto text-[11px] text-[var(--text-tertiary)]">
                    {memberIssues.length} issue{memberIssues.length !== 1 ? "s" : ""}
                  </span>
                </div>
                {/* Issues mini-table */}
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)]">
                      <th className="px-5 py-2 text-left font-medium text-[var(--text-tertiary)] w-20">ID</th>
                      <th className="px-3 py-2 text-left font-medium text-[var(--text-tertiary)]">Title</th>
                      <th className="px-3 py-2 text-left font-medium text-[var(--text-tertiary)] w-24">Priority</th>
                      <th className="px-3 py-2 text-left font-medium text-[var(--text-tertiary)] w-32">Status</th>
                      <th className="px-5 py-2 text-right font-medium text-[var(--text-tertiary)] w-12">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberIssues.map((issue, idx) => (
                      <tr
                        key={issue.id}
                        className={`${idx % 2 === 1 ? "bg-[var(--bg-elevated)]/30" : ""} hover:bg-[var(--bg-elevated)] transition-colors`}
                      >
                        <td className="px-5 py-2 font-mono text-[var(--text-tertiary)]">{issue.identifier}</td>
                        <td className="px-3 py-2 text-[var(--text-secondary)] max-w-xs truncate">{issue.title}</td>
                        <td className="px-3 py-2"><PriorityBadge priority={issue.priority} size="sm" /></td>
                        <td className="px-3 py-2"><StatusBadge status={issue.status} size="sm" /></td>
                        <td className="px-5 py-2 text-right text-[var(--text-tertiary)]">{issue.storyPoints ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
