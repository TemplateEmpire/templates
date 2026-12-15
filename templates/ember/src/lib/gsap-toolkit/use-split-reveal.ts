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

      /* When splitting into chars, also wrap by words so each word's
         characters are contained within an inline-block word span.
         Without this, individual char spans can line-break mid-word. */
      const splitType = type === "chars" ? "chars,words" : type;
      const split = SplitText.create(ref.current, {
        type: splitType,
        ...(type === "chars" && { wordsClass: "split-text-word" }),
      });
      const elements = split[type] ?? [];

      /* Reveal the parent the moment the split is ready. The element
         starts at opacity:0 via the `.split-reveal-target` CSS rule
         (in the kit's globals.css, gated on prefers-reduced-motion:
         no-preference). The chars themselves are then animated in by
         the gsap.from() below. Without this gate the parent paints
         visible from SSR, then SplitText runs post-hydration and the
         chars snap to opacity:0 — visible flash. */
      gsap.set(ref.current, { perspective: 600, autoAlpha: 1 });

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
    { scope: ref },
  );

  return ref;
}
