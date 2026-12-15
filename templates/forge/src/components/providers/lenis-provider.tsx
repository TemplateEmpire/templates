"use client";

import { useEffect, useState } from "react";

import { getIsMobileSSR } from "@/hooks/use-is-mobile";

/**
 * Smooth-scroll wrapper with two critical perf properties:
 *
 * 1. **Mobile skip.** Skips Lenis on viewports < 768px or coarse-pointer devices
 *    (`getIsMobileSSR` check). Native momentum scroll is faster on those form
 *    factors; Lenis init costs JS parse/exec with no visual win.
 * 2. **Lazy gsap + Lenis import.** Both libs are `import()`-loaded *after* mount
 *    so they never enter the initial shared chunk. This removes ~60 KB of
 *    GSAP + plugins + Lenis from every route's critical path.
 *
 * Both `prefers-reduced-motion` and mid-session toggles are honoured via
 * a reactive MediaQueryList listener.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(() => {
    if (typeof window === "undefined") return null;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion === null) return;
    if (reducedMotion || getIsMobileSSR()) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      try {
        const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([import("lenis"), import("@/lib/gsap")]);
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
        // Chunk load failure — smooth scroll is a progressive enhancement.
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reducedMotion]);

  return <>{children}</>;
}
