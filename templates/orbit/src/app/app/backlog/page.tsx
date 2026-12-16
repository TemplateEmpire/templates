import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { PriorityBadge } from "@/components/app/priority-badge";
import { StatusBadge } from "@/components/app/status-badge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ISSUES, TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Backlog | Orbit",
  description: "Triage, prioritise, and groom your product backlog.",
};

const backlogIssues = ISSUES.filter(
  (i) => i.status === "backlog" || i.status === "todo",
).sort((a, b) => {
  const pOrder = { urgent: 0, high: 1, medium: 2, low: 3, none: 4 };
  return pOrder[a.priority] - pOrder[b.priority];
});

export default function BacklogPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Backlog</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {backlogIssues.length} issues to triage and prioritise
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
              Sort: Priority
            </button>
            <button className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
              Filter
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border-default)] bg-[var(--bg-elevated)]">
                <th className="px-5 py-3 text-left font-medium text-[var(--text-tertiary)] w-20">ID</th>
                <th className="px-3 py-3 text-left font-medium text-[var(--text-tertiary)]">Title</th>
                <th className="px-3 py-3 text-left font-medium text-[var(--text-tertiary)] w-24">Priority</th>
                <th className="px-3 py-3 text-left font-medium text-[var(--text-tertiary)] w-28">Status</th>
                <th className="px-3 py-3 text-left font-medium text-[var(--text-tertiary)] w-20">Assignee</th>
                <th className="px-3 py-3 text-left font-medium text-[var(--text-tertiary)] w-20">Labels</th>
                <th className="px-5 py-3 text-right font-medium text-[var(--text-tertiary)] w-12">Pts</th>
              </tr>
            </thead>
            <tbody>
              {backlogIssues.map((issue, idx) => {
                const assignee = TEAM.find((m) => m.id === issue.assigneeId);
                return (
                  <tr
                    key={issue.id}
                    className={`${idx % 2 === 1 ? "bg-[var(--bg-elevated)]/30" : ""} hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer`}
                  >
                    <td className="px-5 py-3 font-mono text-[var(--text-tertiary)]">{issue.identifier}</td>
                    <td className="px-3 py-3 text-[var(--text-secondary)] max-w-xs truncate">{issue.title}</td>
                    <td className="px-3 py-3"><PriorityBadge priority={issue.priority} size="sm" /></td>
                    <td className="px-3 py-3"><StatusBadge status={issue.status} size="sm" /></td>
                    <td className="px-3 py-3">
                      {assignee ? (
                        <Avatar initials={assignee.initials} color={assignee.avatarColor} size="xs" title={assignee.name} />
                      ) : (
                        <span className="text-[var(--text-tertiary)]">--</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1">
                        {issue.labels.slice(0, 2).map((l) => (
                          <Badge key={l} variant="secondary" className="text-[9px] px-1.5 py-0">{l}</Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-[var(--text-tertiary)]">{issue.storyPoints ?? "--"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
