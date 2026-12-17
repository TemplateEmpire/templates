import { Agent } from "@/lib/mock-data";
import { StatusDot } from "@/components/ui/status-dot";
import { Badge } from "@/components/ui/badge";

interface AgentCardProps {
  agent: Agent;
  index?: number;
}

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

export function AgentCard({ agent, index = 0 }: AgentCardProps) {
  const statusVariant =
    agent.status === "running"
      ? "running"
      : agent.status === "error"
      ? "error"
      : agent.status === "paused"
      ? "paused"
      : "idle";

  return (
    <article
      className="panel flex flex-col gap-4 p-5 hover:border-(--border-hover) hover:-translate-y-[3px] transition-all duration-200 animate-fade-up"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <StatusDot status={agent.status} pulse={agent.status === "running"} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-(--text-primary) truncate">{agent.name}</p>
            <p className="text-xs font-mono text-(--text-tertiary) mt-0.5">{agent.model}</p>
          </div>
        </div>
        <Badge variant={statusVariant}>{agent.status}</Badge>
      </div>

      {/* Last action */}
      <p className="text-xs text-(--text-secondary) line-clamp-2 leading-relaxed">
        {agent.lastAction}
        <span className="ml-1.5 text-(--text-tertiary)">{agent.lastActionAt}</span>
      </p>

      {/* Success rate bar */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-(--text-tertiary)">Success rate</span>
          <span className="text-[11px] font-mono text-(--text-secondary)">{agent.successRate}%</span>
        </div>
        <div className="h-1 rounded-full bg-(--bg-elevated) overflow-hidden">
          <div
            className="h-full rounded-full bg-(--brand-violet) origin-left animate-bar-fill"
            style={{
              width: `${agent.successRate}%`,
              animationDelay: `${index * 70 + 300}ms`,
            }}
            role="meter"
            aria-valuenow={agent.successRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${agent.name} success rate`}
          />
        </div>
      </div>

      {/* Footer stats */}
      <div className="flex items-center justify-between pt-1 border-t border-(--border-default) text-[11px] font-mono text-(--text-tertiary)">
        <span>{agent.tasks} active task{agent.tasks !== 1 ? "s" : ""}</span>
        <span>{formatTokens(agent.tokensUsed)} tokens</span>
      </div>
    </article>
  );
}
