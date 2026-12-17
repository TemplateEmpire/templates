"use client";

import { useEffect, useRef } from "react";
import { useMotionSafe } from "@/lib/motion";

/**
 * Ambient cursor glow that follows the mouse across the entire page.
 * Place once in root layout for a premium atmosphere effect.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const motionSafe = useMotionSafe();

  useEffect(() => {
    if (!motionSafe) return;
    const el = ref.current;
    if (!el) return;

    let rafId: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currentX = lerp(currentX, targetX, 0.12);
      currentY = lerp(currentY, targetY, 0.12);
      el.style.transform = `translate(${currentX - 200}px, ${currentY - 200}px)`;
      rafId = requestAnimationFrame(tick);
    };

    globalThis.addEventListener("mousemove", handleMove);
    rafId = requestAnimationFrame(tick);

    return () => {
      globalThis.removeEventListener("mousemove", handleMove);
      cancelAnimationFrame(rafId);
    };
  }, [motionSafe]);

  if (!motionSafe) return null;

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 z-[9999] h-[400px] w-[400px] rounded-full opacity-[0.06]"
      style={{
        background: "radial-gradient(circle, var(--color-primary, var(--glow-cursor-fallback)), transparent 70%)",
        willChange: "transform",
      }}
      aria-hidden="true"
    />
  );
}
