/* Server-compatible — no hooks, no `"use client"`. Previously a Motion
   Client Component using `whileInView`; the same fade-up entrance is now
   driven by the CSS `.animate-fade-up` keyframe (see globals.css). The
   component renders pure JSX with an inline `animationDelay`, so it can
   be used from both Server and Client trees and ships zero JS for the
   40+ callers across the marketing surface and dashboard.

   Reduced motion: globals.css ships a dedicated `prefers-reduced-motion:
   reduce` rule directly under the `.animate-fade-up` declaration that
   sets `animation: none` — that clears the keyframe AND the inline
   `animationDelay` together, so reduced-motion users see content
   immediately rather than waiting for the delay window to elapse before
   the `fill-mode: both` `to` state applies.

   API note: the original `delay` prop was in seconds (e.g. 0.12); we
   preserve that contract and convert to milliseconds internally for the
   CSS `animationDelay` so all 40 callers continue to work unchanged. */
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type RevealTag = "div" | "section" | "article";

interface RevealProps {
  as?: RevealTag;
  className?: string;
  /** Delay in seconds (matches the original Motion-based API). */
  delay?: number;
  children: React.ReactNode;
}

export function Reveal({ as = "div", className, delay = 0, children }: RevealProps) {
  const style: CSSProperties | undefined =
    delay > 0 ? { animationDelay: `${Math.round(delay * 1000)}ms` } : undefined;
  const classes = cn("animate-fade-up", className);

  if (as === "section") {
    return (
      <section className={classes} style={style}>
        {children}
      </section>
    );
  }

  if (as === "article") {
    return (
      <article className={classes} style={style}>
        {children}
      </article>
    );
  }

  return (
    <div className={classes} style={style}>
      {children}
    </div>
  );
}
