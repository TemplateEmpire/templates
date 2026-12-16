import { cn } from "@/lib/utils";

type ProgressVariant = "emerald" | "blue" | "xp";

interface ProgressProps {
  value: number;
  variant?: ProgressVariant;
  size?: "sm" | "md";
  label?: string;
  showValue?: boolean;
  className?: string;
}

const trackColors: Record<ProgressVariant, string> = {
  emerald: "bg-(--brand-indigo-muted)",
  blue: "bg-(--brand-blue-muted)",
  xp: "bg-(--brand-xp-muted)",
};

const fillColors: Record<ProgressVariant, string> = {
  emerald: "bg-(--brand-indigo)",
  blue: "bg-(--brand-blue)",
  xp: "bg-gradient-to-r from-(--brand-xp) to-[var(--viz-orange)]",
};

const sizeClasses = {
  sm: "h-1.5",
  md: "h-2.5",
};

export function Progress({
  value,
  variant = "emerald",
  size = "md",
  label,
  showValue = false,
  className,
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("w-full", className)}>
      {(label ?? showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-xs font-medium text-(--text-secondary)">
              {label}
            </span>
          )}
          {showValue && (
            <span className="text-xs font-semibold text-(--text-primary)">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          "w-full rounded-full overflow-hidden",
          sizeClasses[size],
          trackColors[variant],
        )}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? `${clamped}% complete`}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-out",
            fillColors[variant],
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
