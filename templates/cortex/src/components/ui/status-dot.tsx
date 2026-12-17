import { cn } from "@/lib/utils";
import type { AgentStatus } from "@/lib/mock-data";

interface StatusDotProps {
  status: AgentStatus;
  className?: string;
  pulse?: boolean;
}

const colorMap: Record<AgentStatus, string> = {
  running: "bg-(--status-running)",
  idle: "bg-(--status-idle)",
  error: "bg-(--status-error)",
  paused: "bg-(--status-paused)",
};

export function StatusDot({ status, className, pulse = false }: StatusDotProps) {
  return (
    <span
      className={cn(
        "inline-block w-2 h-2 rounded-full flex-shrink-0",
        colorMap[status],
        pulse && status === "running" && "pulse",
        className
      )}
      role="img"
      aria-label={`Status: ${status}`}
    />
  );
}
