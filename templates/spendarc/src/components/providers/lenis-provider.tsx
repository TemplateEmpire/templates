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
 * Reduced-motion gating: CSS `scroll-behavior: auto` does NOT stop Lenis (it
 * owns its own rAF loop + wheel/touch listeners), so we must skip
 * `new Lenis()` entirely when the user opts out. A tiny local matchMedia
 * listener (`useReducedMotionLocal`) reacts to live OS-setting changes
 * without pulling `motion/react` into the shared root bundle — LenisProvider
 * is mounted at `<Providers>`, so any static `motion/react` import here
 * leaks the Motion runtime into every route. The inline `matchMedia` check
 * below is retained as a belt-and-braces SSR/hydration guard.
 */
function useReducedMotionLocal(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const prefersReduced = useReducedMotionLocal();
  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 639px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
  }, [prefersReduced]);

  return <>{children}</>;
}
