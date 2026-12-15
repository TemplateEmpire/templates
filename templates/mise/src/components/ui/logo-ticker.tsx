"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface LogoTickerProps {
  logos: Array<{ name: string; abbr?: string }>;
  /** Seconds for one full scroll cycle */
  speed?: number;
  className?: string;
  reverse?: boolean;
}

/**
 * GPU-composited infinite logo ticker using pure CSS animation.
 * Duplicates items for seamless loop. Pauses on hover.
 */
export function LogoTicker({
  logos,
  speed = 20,
  className = "",
  reverse = false,
}: LogoTickerProps) {
  const [prefersReduced, setPrefersReduced] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time media query read
    setPrefersReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  const items = [...logos, ...logos];

  return (
    <div
      className={cn("group/ticker relative overflow-hidden", className)}
      style={{ maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)" }}
    >
      <div
        className="flex w-max items-center hover:[animation-play-state:paused]"
        aria-hidden="true"
        style={prefersReduced ? { willChange: "transform" } : {
          animationName: "ticker",
          animationDuration: `${speed}s`,
          animationTimingFunction: "linear",
          animationIterationCount: "infinite",
          animationDirection: reverse ? "reverse" : "normal",
          willChange: "transform",
        }}
      >
        {items.map((logo, i) => (
          <div
            key={i}
            className="flex-shrink-0 flex items-center justify-center h-8 min-w-28 px-4 mx-3 rounded-md border border-white/8 bg-white/[0.03]"
          >
            <span className="text-sm font-medium text-muted-foreground whitespace-nowrap tracking-wide">
              {logo.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
