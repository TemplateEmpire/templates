"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/*
 * Lenis smooth-scroll with reduced-motion guard.
 *
 * WCAG 2.3.3 / 2.2.2: users who set `prefers-reduced-motion: reduce` opt
 * out of motion-based user-agent behaviour, which includes scroll inertia
 * hijacking. We never instantiate Lenis for those users — native scroll
 * stays intact. `useReducedMotion()` from motion/react subscribes to the
 * matchMedia change event internally, so OS-level toggles during the
 * session tear down or start Lenis as the preference flips without
 * requiring a page reload.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: true,
    });

    let animFrameId = requestAnimationFrame(function raf(time: number) {
      lenis.raf(time);
      animFrameId = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(animFrameId);
      lenis.destroy();
    };
  }, [prefersReduced]);

  return <>{children}</>;
}
