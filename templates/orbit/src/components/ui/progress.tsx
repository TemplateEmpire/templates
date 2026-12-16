import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number; // 0-100
  className?: string;
  trackClassName?: string;
  variant?: "default" | "violet" | "teal" | "success";
  size?: "sm" | "md";
}

const variantColors = {
  default: "bg-[var(--brand-accent-solid)]",
  violet: "bg-[var(--brand-accent-solid)]",
  teal: "bg-[var(--brand-teal)]",
  success: "bg-[var(--status-done)]",
};

export function Progress({
  value,
  className,
  trackClassName,
  variant = "default",
  size = "md",
}: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "w-full overflow-hidden rounded-full bg-[var(--bg-overlay)]",
        size === "sm" ? "h-1" : "h-1.5",
        trackClassName,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500 ease-out",
          variantColors[variant],
          className,
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
