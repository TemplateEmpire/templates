"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, ScrollTrigger } from "@/lib/gsap";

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

export function useSplitReveal(options: SplitRevealOptions = {}): RefObject<HTMLElement | null> {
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

  useGSAP(
    () => {
      if (!ref.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches) return;

      const split = SplitText.create(ref.current, {
        // Wrap each word too, so a headline never breaks in the middle of one.
        type: type === "chars" ? "words,chars" : type,
      });
      const elements = split[type] ?? [];

      gsap.set(ref.current, { perspective: 600 });

      // Never animate opacity via GSAP — it bakes opacity:0 into the static
      // HTML during export, making content invisible until JS runs. Use
      // transform-only animations so all text is visible from first paint.
      const fromVars: gsap.TweenVars = {
        y: fromY,
        rotateX,
        duration,
        stagger,
        ease,
        paused: scrollTrigger,
      };

      const animation = gsap.from(elements, fromVars);

      let st: ReturnType<typeof ScrollTrigger.create> | undefined;
      if (scrollTrigger) {
        st = ScrollTrigger.create({
          trigger: ref.current,
          start: `top ${100 - triggerAmount * 100}%`,
          onEnter: () => animation.play(),
          once: true,
        });
      }

      return () => {
        split.revert();
        st?.kill();
      };
    },
    {
      scope: ref,
      dependencies: [type, stagger, duration, fromY, rotateX, scrollTrigger, triggerAmount, ease],
      revertOnUpdate: true,
    },
  );

  return ref;
}
