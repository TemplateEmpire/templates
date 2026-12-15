import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StarBorderProps {
  children: ReactNode;
  className?: string;
  /** Colour of the travelling light. Any CSS colour or token. */
  color?: string;
  /** Diameter of the light in pixels. */
  starSize?: number;
  /** Seconds for one lap of the border. */
  duration?: number;
  /** Corner radius of the card inside. */
  borderRadius?: string;
}

const STYLES = `
.star-lap { display: none; }
@supports (offset-path: rect(0 100% 100% 0 round 1rem)) {
  @media (prefers-reduced-motion: no-preference) {
    .star-lap { display: block; animation: star-lap linear infinite; }
  }
}
@keyframes star-lap { to { offset-distance: 100%; } }
`;

/**
 * Sends a small light round the edge of a card along a CSS motion path.
 * Browsers without `offset-path: rect()`, and visitors who prefer reduced
 * motion, see the card with a still outline.
 */
export function StarBorder({
  children,
  className,
  color = "var(--brand-accent)",
  starSize = 6,
  duration = 6,
  borderRadius = "1rem",
}: StarBorderProps) {
  const star: CSSProperties = {
    width: starSize,
    height: starSize,
    background: color,
    boxShadow: `0 0 ${starSize * 2}px ${starSize / 2}px ${color}`,
    offsetPath: `rect(0 100% 100% 0 round ${borderRadius})`,
    animationDuration: `${duration}s`,
  };

  return (
    <div className={cn("relative", className)}>
      <style href="star-border" precedence="default">{STYLES}</style>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border opacity-40"
        style={{ borderRadius, borderColor: color }}
      />
      <span aria-hidden="true" className="star-lap pointer-events-none absolute top-0 left-0 rounded-full" style={star} />
    </div>
  );
}
