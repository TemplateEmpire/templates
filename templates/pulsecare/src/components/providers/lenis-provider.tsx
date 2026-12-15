"use client";

import { useEffect, useSyncExternalStore } from "react";

import { getIsMobileSSR } from "@/hooks/use-is-mobile";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotion(): boolean | null {
  return window.matchMedia(REDUCED_MOTION).matches;
}

function getServerReducedMotion(): boolean | null {
  return null;
}

/**
 * Smooth-scroll wrapper with two critical perf properties:
 *
 * 1. **Mobile skip.** Native momentum scroll is faster and matches platform UX;
 *    initialising Lenis on touch devices costs JS parse/exec with no visual win.
 * 2. **Lazy gsap + Lenis import.** Both libs are `import()`-loaded *after* mount
 *    so they never enter the initial shared chunk. This removes ~60 KB of
 *    GSAP + plugins + Lenis from every route's critical path.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );

  useEffect(() => {
    if (reducedMotion === null) return;
    if (reducedMotion || getIsMobileSSR()) return;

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
          syncTouch: false,
          touchMultiplier: 2,
          wheelMultiplier: 1,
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
        // import failed — skip Lenis init, native scroll remains
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reducedMotion]);

  return <>{children}</>;
}
