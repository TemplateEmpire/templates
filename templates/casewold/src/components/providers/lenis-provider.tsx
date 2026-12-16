"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getIsMobileSSR } from "@/hooks/use-is-mobile";
import { useMotionPreference } from "@/hooks/use-motion-preference";

/**
 * Lenis smooth scroll with GSAP ScrollTrigger bridge.
 *
 * Disabled on:
 *   - mobile (< 768px or coarse pointer) — native scroll is smoother on
 *     touch devices and avoids fighting iOS/Android momentum
 *   - prefers-reduced-motion: reduce — Lenis intercepts wheel/touch events
 *     in JavaScript, so the CSS reduced-motion override (animation-duration:
 *     0.01ms) cannot stop it. Smooth-wheel scrolling is itself a motion
 *     effect (WCAG 2.3.3 / OS-level pref). Foundation-level guard so every
 *     downstream kit inherits the correct behaviour.
 *
 * `useMotionPreference()` is a useSyncExternalStore hook that already
 * subscribes to the matchMedia change event + the kit's in-app toggle, so
 * toggling the pref mid-session re-runs the effect and tears down or
 * re-instantiates the Lenis instance.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const { motionEnabled } = useMotionPreference();

  useEffect(() => {
    if (getIsMobileSSR()) return;
    if (!motionEnabled) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 2,
      wheelMultiplier: 1,
    });

    (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      delete (window as Window & { __lenis?: Lenis }).__lenis;
    };
  }, [motionEnabled]);

  return <>{children}</>;
}
