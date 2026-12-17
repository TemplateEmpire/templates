import { Terminal, Filter, Search, CheckCircle, XCircle, Clock, Ban } from "lucide-react";
import { runLogs, type RunStatus } from "@/lib/mock-data-extended";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG: Record<RunStatus, { Icon: React.ComponentType<{ className?: string }>; color: string; badge: "running" | "idle" }> = {
  success: { Icon: CheckCircle, color: "text-(--status-running)", badge: "running" },
  failure: { Icon: XCircle, color: "text-(--status-error)", badge: "idle" },
  timeout: { Icon: Clock, color: "text-(--status-warning)", badge: "idle" },
  cancelled: { Icon: Ban, color: "text-(--text-tertiary)", badge: "idle" },
};

export function LogsContent() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Run Logs</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          Complete execution history with status, duration, cost, and trigger source.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-(--text-tertiary)" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search run logs by agent or run ID"
            placeholder="Search by agent, run ID..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-(--bg-surface) border border-(--border-default) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:border-(--brand-violet)"
          />
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-(--border-default) text-xs text-(--text-secondary) hover:text-(--text-primary) hover:border-(--border-hover) transition-colors"
        >
          <Filter className="w-3.5 h-3.5" aria-hidden="true" />
          Filter
        </button>
      </div>

      {/* Logs Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-(--border-default)">
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Status</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Agent</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Run ID</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Model</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Duration</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Tokens</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Cost</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Trigger</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Time</th>
              </tr>
            </thead>
            <tbody>
              {runLogs.map(({ id, agentName, runId, status, startedAt, duration, tokensUsed, cost, model, trigger }, i) => {
                const cfg = STATUS_CONFIG[status];
                return (
                  <tr
                    key={id}
                    className="border-b border-(--border-default) last:border-b-0 hover:bg-(--bg-elevated)/40 transition-colors animate-fade-up"
                    style={{ animationDelay: `${i * 70}ms` }}
                  >
                    <td className="px-4 py-2.5">
                      <cfg.Icon className={`w-4 h-4 ${cfg.color}`} aria-hidden="true" />
                    </td>
                    <td className="px-4 py-2.5 text-sm text-(--text-primary)">{agentName}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-xs font-mono text-(--text-secondary) bg-(--bg-elevated) px-1.5 py-0.5 rounded">{runId}</span>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-mono text-(--text-secondary)">{model}</td>
                    <td className="px-4 py-2.5 text-xs font-mono text-(--text-primary)">{duration}</td>
                    <td className="px-4 py-2.5 text-xs font-mono text-(--text-primary)">{tokensUsed.toLocaleString("en-US")}</td>
                    <td className="px-4 py-2.5 text-xs font-mono text-(--text-primary)">{cost}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={trigger === "API call" ? "running" : "idle"}>
                        {trigger}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-mono text-(--text-tertiary)">{startedAt}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log stream hint */}
      <div className="flex items-center gap-2 px-4 py-3 rounded-lg border border-dashed border-(--border-default)">
        <Terminal className="w-4 h-4 text-(--brand-violet)" aria-hidden="true" />
        <span className="text-xs text-(--text-tertiary)">
          Live log streaming available via WebSocket at <code className="font-mono text-(--brand-violet)">wss://api.cortex.example/v1/logs/stream</code>
        </span>
      </div>
    </div>
  );
}
