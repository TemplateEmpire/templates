"use client";

import { useEffect, useState } from "react";

/**
 * Smooth-scroll wrapper with two critical perf properties:
 *
 * 1. **Mobile skip.** Native momentum scroll is faster and matches platform UX;
 *    initialising Lenis on touch devices costs JS parse/exec with no visual win.
 * 2. **Lazy gsap + Lenis import.** Both libs are `import()`-loaded *after* mount
 *    so they never enter the initial shared chunk. This removes ~60 KB of
 *    GSAP + plugins + Lenis from every non-animated route's critical path.
 *
 * The ScrollTrigger <-> Lenis ticker bridge still wires up on desktop, so
 * hero/below-fold scroll animations behave identically.
 *
 * Both `prefers-reduced-motion` and viewport-width are tracked reactively via
 * MediaQueryList listeners so changes mid-session (e.g. the user enabling
 * reduced-motion in system preferences) are honoured without a page reload.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  // Initialise from matchMedia on first client render; null during SSR.
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(() => {
    if (typeof window === "undefined") return null;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [isMobile, setIsMobile] = useState<boolean | null>(() => {
    if (typeof window === "undefined") return null;
    return window.matchMedia("(max-width: 639px)").matches;
  });

  // Keep state reactive to mid-session OS/viewport changes.
  useEffect(() => {
    const motionMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMql = window.matchMedia("(max-width: 639px)");

    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);

    motionMql.addEventListener("change", onMotionChange);
    mobileMql.addEventListener("change", onMobileChange);

    return () => {
      motionMql.removeEventListener("change", onMotionChange);
      mobileMql.removeEventListener("change", onMobileChange);
    };
  }, []);

  useEffect(() => {
    // Wait until both queries have resolved post-mount
    if (reducedMotion === null || isMobile === null) return;
    // Skip on mobile or when user prefers reduced motion
    if (isMobile || reducedMotion) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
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

      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        lenis.off("scroll", ScrollTrigger.update);
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reducedMotion, isMobile]);

  return <>{children}</>;
}
