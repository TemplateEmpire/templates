/* ItineraryLine — dotted travel-itinerary connector between journey-strip
 * cards. Uses an inline SVG dashed path so it scales cleanly and respects
 * theme colour tokens. Server-renderable, no motion.
 */
"use client";

import { cn } from "@/lib/utils";

interface ItineraryLineProps {
  orientation?: "horizontal" | "vertical";
  /** Length in CSS units (px or %). Default "100%". */
  length?: string;
  /** Stroke colour — defaults to brand accent at 40% mix. */
  colour?: string;
  className?: string;
}

export function ItineraryLine({
  orientation = "horizontal",
  length = "100%",
  colour = "color-mix(in srgb, var(--brand-accent) 40%, transparent)",
  className,
}: ItineraryLineProps) {
  if (orientation === "horizontal") {
    return (
      <svg
        role="presentation"
        aria-hidden="true"
        className={cn("block", className)}
        height="14"
        width={length}
        preserveAspectRatio="none"
        viewBox="0 0 100 14"
      >
        {/* Dashed travel path with two endpoint dots */}
        <circle cx="3" cy="7" r="3" fill={colour} />
        <line
          x1="8"
          y1="7"
          x2="92"
          y2="7"
          stroke={colour}
          strokeWidth="1.5"
          strokeDasharray="3 3"
          strokeLinecap="round"
        />
        <circle cx="97" cy="7" r="3" fill={colour} />
      </svg>
    );
  }

  return (
    <svg
      role="presentation"
      aria-hidden="true"
      className={cn("block", className)}
      width="14"
      height={length}
      preserveAspectRatio="none"
      viewBox="0 0 14 100"
    >
      <circle cx="7" cy="3" r="3" fill={colour} />
      <line
        x1="7"
        y1="8"
        x2="7"
        y2="92"
        stroke={colour}
        strokeWidth="1.5"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <circle cx="7" cy="97" r="3" fill={colour} />
    </svg>
  );
}
