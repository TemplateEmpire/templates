"use client";

import { useEffect, useRef, useCallback, type ReactNode } from "react";
import { useMotionSafe } from "@/lib/motion";

interface CardHighlighterProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Cursor-tracking card border glow container.
 *
 * Tracks mouse position across a grid of cards and sets
 * --mouse-x / --mouse-y CSS custom properties on each child card.
 * The actual glow effect is rendered via CSS radial-gradient on
 * a ::before pseudo-element (see the card-highlighter-item class).
 *
 * ~30 lines of JS — pure CSS does the visual work.
 */
export function CardHighlighter({
  children,
  className = "",
}: CardHighlighterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const motionSafe = useMotionSafe();

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!motionSafe) return;
      const container = containerRef.current;
      if (!container) return;

      const cards = container.querySelectorAll<HTMLElement>(
        ".card-highlighter-item",
      );
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      }
    },
    [motionSafe],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !motionSafe) return;

    container.addEventListener("mousemove", handleMouseMove);
    return () => container.removeEventListener("mousemove", handleMouseMove);
  }, [motionSafe, handleMouseMove]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
