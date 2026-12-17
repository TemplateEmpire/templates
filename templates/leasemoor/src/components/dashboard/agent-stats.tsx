import { Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import type { Agent } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

interface AgentStatsProps {
  agents: Agent[];
}

export default function AgentStats({ agents }: AgentStatsProps) {
  const maxRevenue = Math.max(...agents.map((a) => a.revenue));

  return (
    <div className="space-y-4">
      {agents.map((agent) => (
        <div
          key={agent.id}
          className="flex items-center gap-4 rounded-xl border p-4"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--scrim-white-08)",
          }}
        >
          {/* Avatar */}
          <Avatar size="lg">
            <AvatarFallback style={{ background: agent.avatarColor, color: "var(--on-accent)" }}>
              {agent.initials}
            </AvatarFallback>
          </Avatar>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div>
                <p
                  className="text-sm font-semibold leading-none"
                  style={{ color: "var(--text-primary)" }}
                >
                  {agent.name}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                  {agent.role}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Star size={12} fill="var(--brand-accent)" strokeWidth={0} aria-hidden="true" />
                <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                  {agent.rating}
                </span>
              </div>
            </div>

            {/* Revenue bar */}
            <Progress
              value={agent.revenue}
              max={maxRevenue}
              color={agent.avatarColor}
              className="mt-2.5"
              aria-label={`${agent.name} revenue`}
            />

            {/* Revenue + stats row */}
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                {formatCurrency(agent.revenue)}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {agent.activeListings} active
                </span>
                <span className="text-xs" style={{ color: "var(--text-tertiary)" }}>
                  {agent.closedDeals} closed
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
