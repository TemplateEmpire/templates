import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { PriorityBadge } from "@/components/app/priority-badge";
import { StatusBadge } from "@/components/app/status-badge";
import { Badge } from "@/components/ui/badge";
import { ISSUES, TEAM } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "My Issues | Orbit",
  description: "All issues assigned to you across projects.",
};

/* Current user is Wei Zhang (m1) */
const myIssues = ISSUES.filter((i) => i.assigneeId === "m1").sort((a, b) => {
  const statusOrder = { "in-progress": 0, "in-review": 1, todo: 2, backlog: 3, done: 4, cancelled: 5 };
  return (statusOrder[a.status] ?? 5) - (statusOrder[b.status] ?? 5);
});

const currentUser = TEAM.find((m) => m.id === "m1")!;

export default function MyIssuesPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1100px] mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-bold text-[var(--text-primary)]">My Issues</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {myIssues.length} issues assigned to {currentUser.name}
          </p>
        </div>

        {/* Group by status */}
        {(["in-progress", "in-review", "todo", "backlog", "done"] as const).map((status) => {
          const statusIssues = myIssues.filter((i) => i.status === status);
          if (statusIssues.length === 0) return null;
          return (
            <div key={status} className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <StatusBadge status={status} />
                <span className="text-[10px] text-[var(--text-tertiary)]">{statusIssues.length}</span>
              </div>
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden divide-y divide-[var(--border-subtle)]">
                {statusIssues.map((issue) => (
                  <a
                    key={issue.id}
                    href="/app/issue/"
                    className="flex items-center gap-3 px-5 py-3 hover:bg-[var(--bg-elevated)] transition-colors"
                  >
                    <span className="text-[10px] font-mono text-[var(--text-tertiary)] w-16 shrink-0">{issue.identifier}</span>
                    <span className="text-xs text-[var(--text-primary)] flex-1 truncate">{issue.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {issue.labels.slice(0, 2).map((l) => (
                        <Badge key={l} variant="secondary" className="text-[9px] px-1.5 py-0">{l}</Badge>
                      ))}
                      <PriorityBadge priority={issue.priority} size="sm" />
                      <span className="text-[10px] text-[var(--text-tertiary)] bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded">
                        {issue.storyPoints}p
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
