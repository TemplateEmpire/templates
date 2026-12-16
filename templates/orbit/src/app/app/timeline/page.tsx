import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { TimelineView } from "@/components/app/timeline-view";
import { TIMELINE_TASKS, CURRENT_SPRINT } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Timeline | Orbit",
  description: "Gantt-style timeline for sprint planning and dependency tracking.",
};

export default function TimelinePage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Timeline</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {CURRENT_SPRINT.name} · {CURRENT_SPRINT.startDate} → {CURRENT_SPRINT.endDate}
            </p>
          </div>

          {/* Sprint selector (decorative) */}
          <div className="flex items-center gap-2">
            <button className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-1.5 rounded hover:bg-[var(--bg-elevated)] transition-colors">
              ‹
            </button>
            <span className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]">
              {CURRENT_SPRINT.name}
            </span>
            <button className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-1.5 rounded hover:bg-[var(--bg-elevated)] transition-colors">
              ›
            </button>
          </div>
        </div>

        {/* Timeline — overflow x */}
        <div className="overflow-x-auto -mx-5 md:-mx-7 px-5 md:px-7 pb-4 hide-scrollbar">
          <div className="min-w-[900px]">
            <TimelineView
              tasks={TIMELINE_TASKS}
              startDate="2026-05-01"
              endDate="2026-06-07"
            />
          </div>
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-secondary)]">
          {[
            { color: "var(--brand-accent-solid)", label: "in-progress" },
            { color: "var(--brand-teal)", label: "in-review" },
            { color: "var(--status-todo)", label: "todo" },
            { color: "var(--status-done)", label: "done" },
            { color: "var(--status-backlog)", label: "backlog" },
          ].map(({ color, label }) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
              {label}
            </span>
          ))}
          <span className="flex items-center gap-1.5 ml-2">
            <span className="h-5 w-px bg-severity-warning" />
            Today
          </span>
        </div>
      </div>
    </AppShell>
  );
}
