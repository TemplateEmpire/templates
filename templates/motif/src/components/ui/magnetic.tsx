"use client";

import { useEffect, useRef } from "react";
import { useMotionSafe } from "@/lib/motion";

/*
 * Magnetic.2
 *
 * Wraps any interactive element. On pointermove within a `strength` × radius
 * of the element's centre, the child translates toward the cursor. On
 * pointerleave, eases back to origin. RAF-smoothed.
 *
 * Respects prefers-reduced-motion (renders children as-is, no event hooks).
 * Does NOT override the child's own hover/focus styles — it only translates.
 *
 * Typical usage:
 *   <Magnetic><Button>Start a project</Button></Magnetic>
 */

interface MagneticProps {
  children: React.ReactNode;
  /** Fraction of pointer offset applied as translation. 0.3 = gentle, 0.6 = strong. */
  strength?: number;
  /** Maximum pixel radius of effect from element centre. */
  radius?: number;
  /** Wrapper tag — use "span" inside inline contexts. */
  as?: "div" | "span";
  className?: string;
}

export function Magnetic({
  children,
  strength = 0.35,
  radius = 120,
  as: Tag = "div",
  className,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement & HTMLSpanElement>(null);
  const motionSafe = useMotionSafe();

  useEffect(() => {
    if (!motionSafe) return;
    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > radius) {
        targetX = 0;
        targetY = 0;
        return;
      }
      targetX = dx * strength;
      targetY = dy * strength;
    };

    const handleLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.15;
      currentY += (targetY - currentY) * 0.15;
      el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    globalThis.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerleave", handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      globalThis.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
      cancelAnimationFrame(rafId);
    };
  }, [motionSafe, strength, radius]);

  return (
    <Tag
      ref={ref}
      className={className}
      style={{ display: "inline-block", willChange: "transform" }}
    >
      {children}
    </Tag>
  );
}
