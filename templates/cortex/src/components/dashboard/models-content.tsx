import { Brain, Zap, Clock, DollarSign } from "lucide-react";
import { models } from "@/lib/mock-data-extended";
import { Badge } from "@/components/ui/badge";

const STATUS_VARIANT = {
  active: "running" as const,
  deprecated: "idle" as const,
  beta: "running" as const,
};

export function ModelsContent() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Model Configuration</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          LLM providers, cost per token, latency benchmarks, and routing preferences.
        </p>
      </div>

      {/* Model Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {models.map(({ id, provider, name, contextWindow, costPer1kInput, costPer1kOutput, avgLatency, status, usagePercent }, i) => (
          <div
            key={id}
            className="panel p-5 animate-fade-up"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <Brain className="w-4 h-4 text-(--brand-violet)" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-(--text-primary)">{name}</h3>
                  <p className="text-[10px] text-(--text-tertiary)">{provider}</p>
                </div>
              </div>
              <Badge variant={STATUS_VARIANT[status]}>
                {status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3 h-3 text-(--text-tertiary)" aria-hidden="true" />
                <div>
                  <p className="text-xs font-mono text-(--text-primary)">{contextWindow}</p>
                  <p className="text-[9px] text-(--text-tertiary)">Context</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-(--text-tertiary)" aria-hidden="true" />
                <div>
                  <p className="text-xs font-mono text-(--text-primary)">{avgLatency}</p>
                  <p className="text-[9px] text-(--text-tertiary)">Avg latency</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <DollarSign className="w-3 h-3 text-(--text-tertiary)" aria-hidden="true" />
                <div>
                  <p className="text-xs font-mono text-(--text-primary)">{costPer1kInput}</p>
                  <p className="text-[9px] text-(--text-tertiary)">Input /1K</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <DollarSign className="w-3 h-3 text-(--text-tertiary)" aria-hidden="true" />
                <div>
                  <p className="text-xs font-mono text-(--text-primary)">{costPer1kOutput}</p>
                  <p className="text-[9px] text-(--text-tertiary)">Output /1K</p>
                </div>
              </div>
            </div>

            {/* Usage bar */}
            <div className="pt-3 border-t border-(--border-default)">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-(--text-tertiary)">Fleet usage</span>
                <span className="text-[10px] font-mono text-(--text-primary)">{usagePercent}%</span>
              </div>
              <div className="h-1.5 bg-(--bg-elevated) rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-(--brand-violet) transition-all duration-500"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
