import type { Issue, Status } from "@/lib/mock-data";
import { ISSUES } from "@/lib/mock-data";
import { IssueCard } from "./issue-card";

interface KanbanBoardProps {
  issues?: Issue[];
  filter?: Status[];
  compact?: boolean;
}

const COLUMNS: { status: Status; label: string; color: string }[] = [
  { status: "backlog", label: "Backlog", color: "var(--status-backlog)" },
  { status: "todo", label: "Todo", color: "var(--status-todo)" },
  { status: "in-progress", label: "In Progress", color: "var(--status-in-progress)" },
  { status: "in-review", label: "In Review", color: "var(--status-in-review)" },
  { status: "done", label: "Done", color: "var(--status-done)" },
];

export function KanbanBoard({ issues: issuesProp, filter, compact: _compact }: KanbanBoardProps) {
  const allIssues = issuesProp ?? ISSUES;
  const issues = filter ? allIssues.filter((i) => filter.includes(i.status)) : allIssues;
  const columns = filter ? COLUMNS.filter((c) => filter.includes(c.status)) : COLUMNS;
  const byStatus = (status: Status) =>
    issues.filter((i) => i.status === status);

  return (
    <div role="region" aria-label="Project board" className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar min-h-[440px]">
      {columns.map((col) => {
        const colIssues = byStatus(col.status);
        return (
          <div key={col.status} role="group" aria-label={col.label} className="flex flex-col w-60 shrink-0">
            {/* Column header */}
            <div className="flex items-center gap-2 mb-3 px-0.5">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: col.color }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {col.label}
              </span>
              <span className="ml-auto text-[10px] text-[var(--text-tertiary)] bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded">
                {colIssues.length}
              </span>
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-2 flex-1 rounded-xl p-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] min-h-[120px]">
              {colIssues.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-[10px] text-[var(--text-tertiary)]">No issues</p>
                </div>
              ) : (
                colIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
