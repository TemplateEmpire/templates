import type { Metadata } from "next";
import { agents } from "@/lib/mock-data";
import { TraceTimeline } from "@/components/dashboard/trace-timeline";

export const metadata: Metadata = { title: "Reasoning Trace" };

export default function TracePage() {
  const runningAgent = agents.find((a) => a.status === "running") ?? agents[0];

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Reasoning Trace</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          Step-by-step thought chain and tool calls for{" "}
          <span className="text-(--brand-violet) font-mono">{runningAgent.name}</span>.
        </p>
      </div>

      {/* Agent selector */}
      <div className="flex flex-wrap gap-2" role="list" aria-label="Select agent">
        {agents.map((a) => (
          <div
            key={a.id}
            role="listitem"
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono cursor-default ${
              a.id === runningAgent.id
                ? "border-(--brand-violet) text-(--brand-violet) bg-(--brand-violet-muted)"
                : "border-(--border-default) text-(--text-tertiary)"
            }`}
          >
            {a.name}
          </div>
        ))}
      </div>

      <TraceTimeline />
    </div>
  );
}
