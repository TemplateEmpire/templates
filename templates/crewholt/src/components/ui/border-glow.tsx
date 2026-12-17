import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BorderGlowProps {
  children: ReactNode;
  className?: string;
  /** Colour of the edge light. Any CSS colour or token. */
  glowColor?: string;
  /** Corner radius of the card inside. */
  borderRadius?: string;
  /** Thickness of the lit edge in pixels. */
  glowWidth?: number;
  /** Seconds the light takes to cross the card on hover. */
  duration?: number;
}

/**
 * Lights the edge of a card on hover. A wide gradient sits just behind the card
 * and slides across while the pointer is over it. CSS transitions only.
 */
export function BorderGlow({
  children,
  className,
  glowColor = "var(--brand-accent)",
  borderRadius = "1rem",
  glowWidth = 2,
  duration = 3,
}: BorderGlowProps) {
  const edge: CSSProperties = {
    inset: -glowWidth,
    borderRadius: `calc(${borderRadius} + ${glowWidth}px)`,
    backgroundImage: `linear-gradient(115deg, transparent 20%, ${glowColor} 45%, ${glowColor} 55%, transparent 80%)`,
    backgroundSize: "300% 100%",
    transitionDuration: `300ms, ${duration}s`,
  };

  return (
    <div className={cn("group/edge relative isolate", className)}>
      <span
        aria-hidden="true"
        style={edge}
        className="pointer-events-none absolute -z-10 [background-position:100%_0] opacity-0 [transition-property:opacity,background-position] ease-out group-hover/edge:[background-position:0%_0] group-hover/edge:opacity-100 motion-reduce:transition-none"
      />
      {children}
    </div>
  );
}
