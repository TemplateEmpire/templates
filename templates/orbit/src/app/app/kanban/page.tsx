import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { KanbanBoard } from "@/components/app/kanban-board";
import { ISSUES } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Kanban | Orbit",
  description: "Drag-and-drop kanban board for your sprint issues.",
};

const STATUSES = [
  { key: "backlog", label: "Backlog" },
  { key: "todo", label: "Todo" },
  { key: "in-progress", label: "In Progress" },
  { key: "in-review", label: "In Review" },
  { key: "done", label: "Done" },
] as const;

export default function KanbanPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Kanban</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ISSUES.length} issues across this sprint</p>
          </div>

          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5">
              {STATUSES.slice(0, 3).map((s) => (
                <button
                  key={s.key}
                  className="rounded-md px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors first:text-[var(--brand-accent-text)] first:bg-[var(--brand-accent-subtle)]"
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
              Assignee
            </button>
            <button className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
              Priority
            </button>
          </div>
        </div>

        {/* Full-width board — hide scrollbar */}
        <div className="overflow-x-auto -mx-5 md:-mx-7 px-5 md:px-7 pb-4 hide-scrollbar">
          <div className="min-w-max">
            <KanbanBoard />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
