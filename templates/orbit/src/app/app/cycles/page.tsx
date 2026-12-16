import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { Progress } from "@/components/ui/progress";
import { CURRENT_SPRINT } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Cycles | Orbit",
  description: "Manage sprint cycles, cadences, and rollover policies.",
};

const CYCLES = [
  {
    name: "Sprint 8",
    status: "active",
    dates: "May 12 - May 23",
    totalPts: CURRENT_SPRINT.totalPoints,
    completedPts: CURRENT_SPRINT.completedPoints,
    issues: 12,
  },
  { name: "Sprint 7", status: "completed", dates: "Apr 28 - May 9", totalPts: 52, completedPts: 48, issues: 14 },
  { name: "Sprint 6", status: "completed", dates: "Apr 14 - Apr 25", totalPts: 45, completedPts: 42, issues: 12 },
  { name: "Sprint 5", status: "completed", dates: "Mar 31 - Apr 11", totalPts: 50, completedPts: 38, issues: 15 },
  { name: "Sprint 4", status: "completed", dates: "Mar 17 - Mar 28", totalPts: 48, completedPts: 44, issues: 13 },
  { name: "Sprint 3", status: "completed", dates: "Mar 3 - Mar 14", totalPts: 42, completedPts: 38, issues: 11 },
];

export default function CyclesPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1000px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">Cycles</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Sprint cycles with auto-roll and configurable cadences.</p>
          </div>
          <button className="rounded-lg bg-[var(--brand-accent-solid)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-accent-hover)] transition-colors">
            New cycle
          </button>
        </div>

        {/* Cycle settings */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 mb-6">
          <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-3">Cycle settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-[var(--text-tertiary)] mb-1">Cadence</p>
              <p className="text-[var(--text-primary)] font-medium">2 weeks</p>
            </div>
            <div>
              <p className="text-[var(--text-tertiary)] mb-1">Auto-roll unfinished</p>
              <p className="text-[var(--text-primary)] font-medium">Enabled</p>
            </div>
            <div>
              <p className="text-[var(--text-tertiary)] mb-1">Start day</p>
              <p className="text-[var(--text-primary)] font-medium">Monday</p>
            </div>
          </div>
        </div>

        {/* Cycle list */}
        <div className="space-y-3">
          {CYCLES.map((cycle) => (
            <div
              key={cycle.name}
              className={`rounded-xl border p-5 ${
                cycle.status === "active"
                  ? "border-[var(--brand-accent-solid)]/30 bg-[var(--brand-accent-subtle)]"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)]"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{cycle.name}</h3>
                  {cycle.status === "active" && (
                    <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-[var(--brand-accent-solid)] text-white">
                      Active
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[var(--text-tertiary)]">{cycle.dates}</span>
              </div>
              <Progress
                value={Math.round((cycle.completedPts / cycle.totalPts) * 100)}
                size="sm"
                variant={cycle.status === "active" ? "default" : "teal"}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-[var(--text-tertiary)]">
                  {cycle.completedPts}/{cycle.totalPts} points ({Math.round((cycle.completedPts / cycle.totalPts) * 100)}%)
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)]">{cycle.issues} issues</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
