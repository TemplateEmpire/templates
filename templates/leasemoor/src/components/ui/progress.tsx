import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  color?: string;
}

function Progress({
  className,
  value = 0,
  max = 100,
  color,
  ...props
}: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("relative h-1.5 w-full overflow-hidden rounded-full", className)}
      style={{ background: "var(--scrim-white-08)" }}
      {...props}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{
          width: `${percentage}%`,
          background: color ?? "var(--brand-accent)",
        }}
      />
    </div>
  );
}

export { Progress };
