"use client";

import { useState } from "react";
import { Calendar, ChevronDown, Filter } from "lucide-react";
import { OrchestratorCanvas } from "@/components/dashboard/orchestrator-canvas";

/* DEMO_CONTENT — run identifiers, agent filter chips and date-range
   labels are placeholder. Replace with real run-history filters when
   wired to your orchestrator backend. */

const RUNS = [
  { id: "7c4e2a", duration: "1.62s", label: "run · 7c4e2a · 1.62s" },
  { id: "9a01d3", duration: "2.18s", label: "run · 9a01d3 · 2.18s" },
  { id: "31bf08", duration: "0.94s", label: "run · 31bf08 · 0.94s" },
  { id: "5e92c7", duration: "3.47s", label: "run · 5e92c7 · 3.47s" },
] as const;

const DATE_RANGES = ["Last 1h", "Last 24h", "Last 7d", "Last 30d"] as const;

const AGENT_FILTERS = ["All agents", "Research", "Analyst", "Writer", "Planner"] as const;

export function WorkflowContent() {
  const [activeRunId, setActiveRunId] = useState<(typeof RUNS)[number]["id"]>("7c4e2a");
  const [dateRange, setDateRange] = useState<(typeof DATE_RANGES)[number]>("Last 24h");
  const [agentFilter, setAgentFilter] = useState<(typeof AGENT_FILTERS)[number]>("All agents");

  const activeRun = RUNS.find((r) => r.id === activeRunId) ?? RUNS[0];

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Workflow Visualiser</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          Directed acyclic graph of agent orchestration, with tasks as they run.
        </p>
      </div>

      {/* Filter strip — visual-only run picker, date range, agent filter */}
      <div
        role="toolbar"
        aria-label="Workflow filters"
        className="flex flex-wrap items-center gap-3"
      >
        {/* Run picker — focus ring lives on the label wrapper via
            :has(:focus-visible) so a keyboard user sees focus without
            the native outline cutting through the inner chevron. */}
        <label className="relative flex items-center gap-2 rounded-lg border border-(--border-default) bg-(--bg-elevated) px-3 py-1.5 text-xs transition-shadow has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--brand-violet) has-[:focus-visible]:border-(--brand-violet)">
          <Filter className="size-3.5 text-(--text-tertiary)" aria-hidden="true" />
          <span className="font-mono uppercase tracking-[0.08em] text-(--text-tertiary)">Run</span>
          <select
            aria-label="Select run"
            value={activeRunId}
            onChange={(e) => setActiveRunId(e.target.value as typeof activeRunId)}
            className="appearance-none bg-transparent pr-5 font-mono text-(--brand-violet) focus-visible:outline-none"
          >
            {RUNS.map((r) => (
              <option key={r.id} value={r.id} className="bg-(--bg-surface) text-(--text-primary)">
                {r.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 size-3 text-(--text-tertiary)" aria-hidden="true" />
        </label>

        {/* Date range chips */}
        <div className="flex items-center gap-1.5 rounded-lg border border-(--border-default) bg-(--bg-elevated) p-1" role="group" aria-label="Date range">
          <Calendar className="ml-1.5 size-3.5 text-(--text-tertiary)" aria-hidden="true" />
          {DATE_RANGES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDateRange(d)}
              aria-pressed={dateRange === d}
              className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                dateRange === d
                  ? "bg-(--brand-violet) text-(--bg-deep)"
                  : "text-(--text-tertiary) hover:text-(--text-secondary)"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Agent filter — focus ring on the wrapper, see Run picker above. */}
        <label className="relative flex items-center gap-2 rounded-lg border border-(--border-default) bg-(--bg-elevated) px-3 py-1.5 text-xs transition-shadow has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--brand-violet) has-[:focus-visible]:border-(--brand-violet)">
          <span className="font-mono uppercase tracking-[0.08em] text-(--text-tertiary)">Agent</span>
          <select
            aria-label="Filter by agent"
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value as typeof agentFilter)}
            className="appearance-none bg-transparent pr-5 text-(--text-primary) focus-visible:outline-none"
          >
            {AGENT_FILTERS.map((a) => (
              <option key={a} value={a} className="bg-(--bg-surface) text-(--text-primary)">
                {a}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 size-3 text-(--text-tertiary)" aria-hidden="true" />
        </label>
      </div>

      <OrchestratorCanvas runId={activeRun.id} runDuration={activeRun.duration} />
    </div>
  );
}
