"use client";

import { useEffect, useRef, type RefObject } from "react";

export interface SplitRevealOptions {
  /** Split type: "chars" | "words" | "lines" (default: "chars") */
  type?: "chars" | "words" | "lines";
  /** Stagger between elements in seconds (default: 0.03) */
  stagger?: number;
  /** Animation duration per element (default: 0.6) */
  duration?: number;
  /** Y offset to animate from (default: 40) */
  fromY?: number;
  /** RotateX for 3D effect (default: 20 for chars, 0 for words/lines) */
  rotateX?: number;
  /** Trigger on scroll into view (default: true) */
  scrollTrigger?: boolean;
  /** Viewport amount to trigger (default: 0.2) */
  triggerAmount?: number;
  /** Easing (default: "expo.out") */
  ease?: string;
}

/**
 * Character/word/line reveal animation. The GSAP + SplitText payload (~80 KB
 * gzipped) is dynamic-imported from inside the effect so it never enters the
 * page's initial chunk — mobile viewports skip the work entirely and desktop
 * viewports fetch it after hydration, off the critical path.
 */
export function useSplitReveal(
  options: SplitRevealOptions = {},
): RefObject<HTMLElement | null> {
  const {
    type = "chars",
    stagger = type === "chars" ? 0.03 : type === "words" ? 0.06 : 0.1,
    duration = 0.6,
    fromY = type === "chars" ? 40 : 24,
    rotateX = type === "chars" ? 20 : 0,
    scrollTrigger = true,
    triggerAmount = 0.2,
    ease = "expo.out",
  } = options;

  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Skip on mobile — SplitText hides the LCP element (opacity:0 from state)
    // until hydration completes, pushing LCP to 6s+ on simulated slow CPU.
    if (window.matchMedia("(max-width: 639px)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      const { gsap, SplitText, ScrollTrigger } = await import("@/lib/gsap");
      if (cancelled || !node.isConnected) return;

      const split = SplitText.create(node, { type });
      const elements = split[type] ?? [];
      gsap.set(node, { perspective: 600 });

      const animation = gsap.from(elements, {
        y: fromY,
        rotateX,
        opacity: 0,
        duration,
        stagger,
        ease,
        paused: scrollTrigger,
      });

      let st: ReturnType<typeof ScrollTrigger.create> | undefined;
      if (scrollTrigger) {
        st = ScrollTrigger.create({
          trigger: node,
          start: `top ${100 - triggerAmount * 100}%`,
          onEnter: () => animation.play(),
          once: true,
        });
      }

      cleanup = () => {
        split.revert();
        st?.kill();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [type, stagger, duration, fromY, rotateX, scrollTrigger, triggerAmount, ease]);

  return ref;
}
