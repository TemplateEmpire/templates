import type { Priority } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface PriorityBadgeProps {
  priority: Priority;
  showLabel?: boolean;
  size?: "sm" | "default";
}

const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; dotColor: string }
> = {
  urgent: {
    label: "Urgent",
    color: "text-[var(--status-urgent-text)] bg-[var(--glow-priority-urgent-faint)] border-[var(--glow-priority-urgent-medium)]",
    dotColor: "bg-[var(--priority-urgent)]",
  },
  high: {
    label: "High",
    color: "text-[var(--status-high-text)] bg-[var(--glow-priority-high-faint)] border-[var(--glow-priority-high-soft)]",
    dotColor: "bg-[var(--priority-high)]",
  },
  medium: {
    label: "Medium",
    color: "text-[var(--status-medium-text)] bg-[var(--glow-priority-medium-faint)] border-[var(--glow-priority-medium-soft)]",
    dotColor: "bg-[var(--priority-medium)]",
  },
  low: {
    label: "Low",
    color: "text-[var(--text-tertiary)] bg-[var(--bg-surface)] border-[var(--border-subtle)]",
    dotColor: "bg-[var(--text-tertiary)]",
  },
  none: {
    label: "None",
    color: "text-[var(--text-tertiary)] bg-[var(--bg-surface)] border-[var(--border-subtle)]",
    dotColor: "bg-[var(--bg-overlay)]",
  },
};

export function PriorityBadge({
  priority,
  showLabel = true,
  size = "default",
}: PriorityBadgeProps) {
  const cfg = PRIORITY_CONFIG[priority];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border font-medium",
        cfg.color,
        size === "sm" ? "text-[9px] px-1.5 py-0.5" : "text-[10px] px-1.5 py-0.5",
      )}
      {...(!showLabel && { "aria-label": `Priority: ${cfg.label}` })}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cfg.dotColor)} />
      {showLabel && cfg.label}
    </span>
  );
}
