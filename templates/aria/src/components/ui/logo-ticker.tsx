"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useMotionPreference } from "@/hooks/use-motion-preference";

interface LogoTickerLogo {
  name: string;
  /** Optional initials fallback when no `wordmark` is supplied. */
  abbr?: string;
  /**
   * Pre-designed monochrome SVG wordmark. When supplied, the ticker renders
   * it inside a shared <svg viewBox="0 0 144 32"> using `currentColor` so the
   * mark inherits the muted-foreground tone. Falls back to an initials chip
   * when omitted (legacy path).
   */
  wordmark?: ReactNode;
}

interface LogoTickerProps {
  logos: Array<LogoTickerLogo>;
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
  const { motionEnabled } = useMotionPreference();
  const items = [...logos, ...logos];

  return (
    <div
      className={cn("group/ticker relative overflow-hidden", className)}
      style={{ maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)" }}
    >
      <div
        className="flex w-max items-center hover:[animation-play-state:paused]"
        aria-hidden="true"
        style={!motionEnabled ? { willChange: "transform" } : {
          animationName: "ticker",
          animationDuration: `${speed}s`,
          animationTimingFunction: "linear",
          animationIterationCount: "infinite",
          animationDirection: reverse ? "reverse" : "normal",
          willChange: "transform",
        }}
      >
        {items.map((logo, i) => (
          <Wordmark
            key={`${logo.name}-${i}`}
            name={logo.name}
            abbr={logo.abbr}
            wordmark={logo.wordmark}
          />
        ))}
      </div>
    </div>
  );
}

function Wordmark({ name, abbr, wordmark }: { name: string; abbr?: string; wordmark?: ReactNode }) {
  return (
    <div className="mx-3 flex h-9 w-36 flex-shrink-0 items-center justify-center text-muted-foreground/75 transition-colors duration-200 hover:text-muted-foreground">
      <svg
        className="h-8 w-full overflow-visible"
        viewBox="0 0 144 32"
        role="img"
        aria-label={name}
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <title>{name}</title>
        {wordmark ?? <InitialsFallback name={name} abbr={abbr} />}
      </svg>
    </div>
  );
}

function InitialsFallback({ name, abbr }: { name: string; abbr?: string }) {
  const mark = abbr ?? name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <rect
        x="0.5"
        y="0.5"
        width="143"
        height="31"
        rx="7"
        fill="color-mix(in oklch, currentColor 6%, transparent)"
        stroke="color-mix(in oklch, currentColor 18%, transparent)"
      />
      <rect
        x="9"
        y="8"
        width="16"
        height="16"
        rx="5"
        fill="color-mix(in oklch, var(--brand-accent) 24%, transparent)"
        stroke="color-mix(in oklch, var(--brand-accent) 48%, transparent)"
      />
      <text
        x="17"
        y="19.5"
        textAnchor="middle"
        stroke="none"
        className="fill-current font-mono text-[7px] font-semibold"
      >
        {mark}
      </text>
      <text
        x="34"
        y="19.5"
        stroke="none"
        className="fill-current text-[11px] font-semibold"
      >
        {name}
      </text>
    </>
  );
}
