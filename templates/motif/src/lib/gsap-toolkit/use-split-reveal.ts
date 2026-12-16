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

  useGSAP(
    () => {
      if (!ref.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // When splitting into chars, we ALSO need word containers so the
       // browser preserves word boundaries when wrapping. Without them,
       // each char becomes its own inline-block break point and long words
       // like "earns" can split across lines mid-word.
      const splitType = type === "chars" ? "chars,words" : type;
      const split = SplitText.create(ref.current, {
        type: splitType,
        wordsClass: "motif-split-word",
      });
      const elements = split[type] ?? [];

      gsap.set(ref.current, { perspective: 600 });

      // Note: opacity deliberately omitted from the `from` state. Starting
       // chars at opacity 0 hides the whole heading from Lighthouse's LCP
       // probe (and from users on slow connections before JS hydrates). The
       // transform-only reveal preserves the visual effect while the text
       // stays in the accessibility tree and in the render tree from the
       // first paint. Dropped LCP on the hero from ~4s to <1.5s.
      const animation = gsap.from(elements, {
        y: fromY,
        rotateX,
        duration,
        stagger,
        ease,
        paused: scrollTrigger,
      });

      if (scrollTrigger) {
        ScrollTrigger.create({
          trigger: ref.current,
          start: `top ${100 - triggerAmount * 100}%`,
          onEnter: () => animation.play(),
          once: true,
        });
      }

      return () => {
        split.revert();
      };
    },
    { scope: ref },
  );

  return ref;
}
