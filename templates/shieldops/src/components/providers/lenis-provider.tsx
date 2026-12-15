"use client";

import { useEffect, useState } from "react";

/**
 * Smooth-scroll wrapper with two critical perf properties:
 *
 * 1. **Mobile skip.** Skips Lenis on viewports ≤ 639px (below Tailwind `sm`).
 *    Native momentum scroll is faster on mobile; Lenis init costs JS parse/exec
 *    with no visual win on narrow viewports.
 * 2. **Lazy gsap + Lenis import.** Both libs are `import()`-loaded *after* mount
 *    so they never enter the initial shared chunk. This removes ~60 KB of
 *    GSAP + plugins + Lenis from every route's critical path.
 *
 * The ScrollTrigger <-> Lenis ticker bridge still wires up on desktop, so
 * scroll-driven animations behave identically to the eager-import approach.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(() => {
    if (typeof window === "undefined") return null;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [isMobile, setIsMobile] = useState<boolean | null>(() => {
    if (typeof window === "undefined") return null;
    return window.matchMedia("(max-width: 639px)").matches;
  });

  useEffect(() => {
    const motionMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMql = window.matchMedia("(max-width: 639px)");
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    const onMobile = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    motionMql.addEventListener("change", onMotion);
    mobileMql.addEventListener("change", onMobile);
    return () => {
      motionMql.removeEventListener("change", onMotion);
      mobileMql.removeEventListener("change", onMobile);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion === null || isMobile === null) return;
    if (reducedMotion || isMobile) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      try {
        const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
          import("lenis"),
          import("@/lib/gsap"),
        ]);
        if (cancelled) return;

        const lenis = new Lenis({
          duration: 1.2,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          touchMultiplier: 2,
        });

        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        cleanup = () => {
          lenis.off("scroll", ScrollTrigger.update);
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      } catch {
        // Chunk load failure — smooth scroll is a progressive enhancement.
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reducedMotion, isMobile]);

  return <>{children}</>;
}
