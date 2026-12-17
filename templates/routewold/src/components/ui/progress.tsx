import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  variant?: "default" | "blue" | "orange" | "success" | "warning" | "danger";
  size?: "sm" | "default" | "lg";
  showLabel?: boolean;
}

const trackClass = "w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]";

const sizeClasses = {
  sm: "h-1",
  default: "h-2",
  lg: "h-3",
};

const fillColors = {
  default: "bg-[var(--accent)]",
  blue: "bg-[var(--accent)]",
  orange: "bg-[var(--alert-warning)]",
  success: "bg-[var(--stock-healthy)]",
  warning: "bg-[var(--stock-low)]",
  danger: "bg-[var(--stock-critical)]",
};

function Progress({
  value,
  variant = "default",
  size = "default",
  showLabel = false,
  className,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("space-y-1", className)} {...props}>
      {showLabel && (
        <span className="text-xs text-[var(--text-tertiary)] font-mono">
          {clamped}%
        </span>
      )}
      <div
        className={cn(trackClass, sizeClasses[size])}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel ?? `${clamped}% complete`}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            fillColors[variant],
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export { Progress };
