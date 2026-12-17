import { AlertTriangle, Info, X } from "lucide-react";
import type { Alert } from "@/lib/mock-data";
import { formatRelativeDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const SEVERITY_STYLES = {
  critical: {
    border: "border-[var(--alert-critical)]/30",
    bg: "bg-[var(--status-failed-bg)]",
    icon: "text-[var(--alert-critical)]",
    dot: "bg-[var(--alert-critical)]",
  },
  warning: {
    border: "border-[var(--alert-warning)]/30",
    bg: "bg-[var(--status-delayed-bg)]",
    icon: "text-[var(--alert-warning)]",
    dot: "bg-[var(--alert-warning)]",
  },
  info: {
    border: "border-[var(--alert-info)]/20",
    bg: "bg-[var(--accent-subtle)]",
    icon: "text-[var(--alert-info)]",
    dot: "bg-[var(--alert-info)]",
  },
};

interface AlertPanelProps {
  alerts: Alert[];
  className?: string;
}

export function AlertPanel({ alerts, className }: AlertPanelProps) {
  const active = alerts.filter((a) => !a.acknowledged);

  if (active.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 py-8 text-center",
          className,
        )}
      >
        <Info className="size-5 text-[var(--text-tertiary)]" aria-hidden="true" />
        <p className="text-sm text-[var(--text-tertiary)]">No active alerts</p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", className)} role="list" aria-label="Active alerts">
      {active.map((alert) => {
        const s = SEVERITY_STYLES[alert.severity];
        return (
          <div
            key={alert.id}
            role="listitem"
            className={cn(
              "flex gap-3 rounded-lg border px-3 py-3",
              s.border,
              s.bg,
            )}
          >
            {/* Icon */}
            <div className="shrink-0 pt-0.5">
              {alert.severity === "info" ? (
                <Info className={cn("size-4", s.icon)} aria-hidden="true" />
              ) : (
                <AlertTriangle className={cn("size-4", s.icon)} aria-hidden="true" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[var(--text-primary)] leading-snug">
                {alert.message}
              </p>
              <p className="mt-1 text-xs font-mono text-[var(--text-tertiary)]">
                {formatRelativeDate(alert.timestamp)}
              </p>
            </div>

            {/* Severity dot */}
            <div className="shrink-0 flex items-center">
              {alert.severity === "critical" && (
                <span className={cn("size-2 rounded-full animate-pulse", s.dot)} role="img" aria-label="Critical" />
              )}
              {alert.severity === "warning" && (
                <span className={cn("size-2 rounded-full", s.dot)} role="img" aria-label="Warning" />
              )}
              {alert.severity === "info" && (
                <X className="size-3.5 text-[var(--text-tertiary)]" aria-hidden="true" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
