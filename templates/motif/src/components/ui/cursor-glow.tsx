"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionSafe } from "@/lib/motion";

/*
 * CustomCursor.1
 *
 * 12px lime dot + 32px blended outline. mix-blend-mode: difference so the
 * cursor inverts over any background. Expands to 60px over interactive
 * elements. Hidden on coarse-pointer devices and when prefers-reduced-motion
 * is set (falls back to native cursor).
 *
 * The outline uses RAF lerp @ 0.18 for a soft trail. The dot sits at the
 * exact pointer position.
 *
 * Kept exported as `CursorGlow` for backwards-compatibility with the
 * existing layout.tsx import.
 */

const OUTLINE_LERP = 0.18;
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], [role="menuitem"], label, input, textarea, select, [data-cursor-hover]';

export function CursorGlow() {
  const dotRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);
  const [isCoarse, setIsCoarse] = useState(false);
  const motionSafe = useMotionSafe();

  useEffect(() => {
    const mql = globalThis.matchMedia("(pointer: coarse)");
    setIsCoarse(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsCoarse(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (!motionSafe || isCoarse) return;

    const dot = dotRef.current;
    const outline = outlineRef.current;
    if (!dot || !outline) return;

    let rafId = 0;
    let targetX = globalThis.innerWidth / 2;
    let targetY = globalThis.innerHeight / 2;
    let outlineX = targetX;
    let outlineY = targetY;

    // Stay hidden until the pointer moves, so nothing sits in the corner on load.
    let hasMoved = false;
    outline.classList.add("motif-cursor--hidden");
    dot.classList.add("motif-cursor--hidden");

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!hasMoved) {
        hasMoved = true;
        outlineX = targetX;
        outlineY = targetY;
        handleEnter();
      }
      dot.style.transform = `translate3d(${targetX - 6}px, ${targetY - 6}px, 0)`;
    };

    const handleOver = (e: Event) => {
      const target = e.target as Element | null;
      if (target && target.closest?.(INTERACTIVE_SELECTOR)) {
        outline.classList.add("motif-cursor--hover");
      }
    };

    const handleOut = (e: Event) => {
      const target = e.target as Element | null;
      if (target && target.closest?.(INTERACTIVE_SELECTOR)) {
        outline.classList.remove("motif-cursor--hover");
      }
    };

    const handleLeave = () => {
      outline.classList.add("motif-cursor--hidden");
      dot.classList.add("motif-cursor--hidden");
    };

    const handleEnter = () => {
      outline.classList.remove("motif-cursor--hidden");
      dot.classList.remove("motif-cursor--hidden");
    };

    const tick = () => {
      outlineX += (targetX - outlineX) * OUTLINE_LERP;
      outlineY += (targetY - outlineY) * OUTLINE_LERP;
      outline.style.transform = `translate3d(${outlineX - 16}px, ${outlineY - 16}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    document.documentElement.classList.add("motif-cursor-hide");
    globalThis.addEventListener("pointermove", handleMove);
    globalThis.addEventListener("mouseover", handleOver, true);
    globalThis.addEventListener("mouseout", handleOut, true);
    document.addEventListener("mouseleave", handleLeave);
    document.addEventListener("mouseenter", handleEnter);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("motif-cursor-hide");
      globalThis.removeEventListener("pointermove", handleMove);
      globalThis.removeEventListener("mouseover", handleOver, true);
      globalThis.removeEventListener("mouseout", handleOut, true);
      document.removeEventListener("mouseleave", handleLeave);
      document.removeEventListener("mouseenter", handleEnter);
      cancelAnimationFrame(rafId);
    };
  }, [motionSafe, isCoarse]);

  if (!motionSafe || isCoarse) return null;

  return (
    <>
      <div
        ref={outlineRef}
        aria-hidden="true"
        className="motif-cursor motif-cursor--outline pointer-events-none fixed left-0 top-0 z-[9999] h-8 w-8 rounded-full border transition-[width,height,opacity] duration-300 ease-out"
        style={{
          mixBlendMode: "difference",
          // --cursor-outline-color is fixed pure white in globals.css and
          // intentionally not overridden in html.light — a literal white value
          // is required for mix-blend-mode:difference inversion to work correctly.
          borderColor: "var(--cursor-outline-color)",
          willChange: "transform",
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="motif-cursor motif-cursor--dot pointer-events-none fixed left-0 top-0 z-[9999] h-3 w-3 rounded-full transition-opacity duration-200"
        style={{
          backgroundColor: "var(--accent)",
          mixBlendMode: "difference",
          willChange: "transform",
        }}
      />
      <style>{`
        .motif-cursor--outline.motif-cursor--hover {
          width: 3.75rem;
          height: 3.75rem;
          margin-left: -0.875rem;
          margin-top: -0.875rem;
        }
        .motif-cursor.motif-cursor--hidden { opacity: 0; }
      `}</style>
    </>
  );
}
