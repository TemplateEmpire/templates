"use client";

import type { HTMLAttributes, PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Colour at the centre of the light. Any CSS colour or token. */
  spotlightColor?: string;
  /** Radius of the light in pixels. */
  radius?: number;
}

/**
 * Card with a soft light that follows the pointer. The position is written to
 * two custom properties on the card, so moving the pointer never re-renders.
 */
export function SpotlightCard({
  spotlightColor = "color-mix(in oklch, var(--brand-accent) 15%, transparent)",
  radius = 300,
  className,
  children,
  onPointerMove,
  ...rest
}: SpotlightCardProps) {
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--light-x", `${event.clientX - box.left}px`);
    card.style.setProperty("--light-y", `${event.clientY - box.top}px`);
    onPointerMove?.(event);
  };

  return (
    <div {...rest} onPointerMove={follow} className={cn("group/light relative isolate", className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/light:opacity-100"
        style={{
          backgroundImage: `radial-gradient(${radius}px at var(--light-x, 50%) var(--light-y, 50%), ${spotlightColor}, transparent)`,
        }}
      />
      {children}
    </div>
  );
}
