"use client";

import { useEffect, useRef, useCallback, type ReactNode } from "react";
import { useMotionSafe } from "@/lib/motion";

interface CardHighlighterProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Cursor-tracking card border glow container.
 * Tracks mouse and sets --mouse-x / --mouse-y on each .card-highlighter-item.
 * Add the .card-highlighter-item class to cards + a CSS ::before gradient.
 */
export function CardHighlighter({ children, className = "" }: CardHighlighterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const motionSafe = useMotionSafe();

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!motionSafe) return;
      const container = containerRef.current;
      if (!container) return;

      const cards = container.querySelectorAll<HTMLElement>(".card-highlighter-item");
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
