/* OccupancyRingGauge — circular SVG progress ring used by PropertyCard and the
 * dashboard overview tiles. Pure SVG, no client-only logic — renders identically
 * on the server. The label inside the ring is the source of truth for screen
 * readers via aria-label on the wrapper.
 */
import { cn } from "@/lib/utils";

interface OccupancyRingGaugeProps {
  /** 0–100. Values outside the range are clamped. */
  value: number;
  /** Outer diameter in pixels. Defaults to 56. */
  size?: number;
  /** Stroke thickness in pixels. Defaults to 5. */
  strokeWidth?: number;
  /** Visible label inside the ring. Defaults to `${value}%`. */
  label?: string;
  /** Hide the inline label (useful for very small rings). Default false. */
  hideLabel?: boolean;
  className?: string;
}

export function OccupancyRingGauge({
  value,
  size = 56,
  strokeWidth = 5,
  label,
  hideLabel = false,
  className,
}: OccupancyRingGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const displayLabel = label ?? `${Math.round(clamped)}%`;

  return (
    <div
      role="img"
      aria-label={`Occupancy ${Math.round(clamped)}%`}
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
        className="-rotate-90"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-primary)"
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--brand-accent)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="occupancy-arc"
        />
      </svg>
      {!hideLabel && (
        <span
          className="absolute inset-0 flex items-center justify-center font-semibold text-[var(--text-primary)]"
          style={{ fontSize: Math.max(10, size * 0.22) }}
        >
          {displayLabel}
        </span>
      )}
    </div>
  );
}
