import type { Status } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: Status;
  size?: "sm" | "default";
}

const STATUS_CONFIG: Record<Status, { label: string; dotColor: string; textColor: string }> = {
  backlog: {
    label: "Backlog",
    dotColor: "bg-[var(--status-backlog)]",
    textColor: "text-[var(--text-tertiary)]",
  },
  todo: {
    label: "Todo",
    dotColor: "bg-[var(--status-todo)]",
    textColor: "text-[var(--status-todo)]",
  },
  "in-progress": {
    label: "In Progress",
    dotColor: "bg-[var(--status-in-progress)]",
    textColor: "text-[var(--brand-teal)]",
  },
  "in-review": {
    label: "In Review",
    dotColor: "bg-[var(--status-in-review)]",
    textColor: "text-[var(--brand-accent-text)]",
  },
  done: {
    label: "Done",
    dotColor: "bg-[var(--status-done)]",
    textColor: "text-[var(--status-done)]",
  },
  cancelled: {
    label: "Cancelled",
    dotColor: "bg-[var(--status-cancelled)]",
    textColor: "text-[var(--text-tertiary)]",
  },
};

export function StatusBadge({ status, size = "default" }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium",
        cfg.textColor,
        size === "sm" ? "text-[10px]" : "text-xs",
      )}
    >
      <span
        className={cn(
          "rounded-full shrink-0",
          cfg.dotColor,
          status === "in-progress" ? "animate-pulse" : "",
          size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2",
        )}
      />
      {cfg.label}
    </span>
  );
}
