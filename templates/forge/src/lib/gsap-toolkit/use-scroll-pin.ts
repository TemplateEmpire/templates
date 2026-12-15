"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface ScrollPinOptions {
  /** Scroll distance as percentage of viewport height (default: "+=200%") */
  scrubLength?: string;
  /** Scrub smoothing (0 = instant, 1 = smooth. Default: 0.5) */
  scrub?: number;
  /** Pin spacing (default: true) */
  pinSpacing?: boolean;
  /** Disable when reduced motion is preferred */
  respectReducedMotion?: boolean;
}

interface ScrollPinReturn {
  sectionRef: RefObject<HTMLElement | null>;
  timelineRef: RefObject<gsap.core.Timeline | null>;
  progressRef: RefObject<number>;
}

export function useScrollPin(options: ScrollPinOptions = {}): ScrollPinReturn {
  const { scrubLength = "+=200%", scrub = 0.5, pinSpacing = true, respectReducedMotion = true } = options;

  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline>(null);
  const progressRef = useRef(0);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      if (respectReducedMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.innerWidth < 768) return; // Mobile static mode

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: scrubLength,
          pin: true,
          pinSpacing,
          scrub,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        },
      });

      timelineRef.current = tl;

      let firstRefreshFrame: number | null = null;
      let secondRefreshFrame: number | null = null;

      firstRefreshFrame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        secondRefreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
      });

      return () => {
        if (firstRefreshFrame !== null) cancelAnimationFrame(firstRefreshFrame);
        if (secondRefreshFrame !== null) cancelAnimationFrame(secondRefreshFrame);
      };
    },
    {
      scope: sectionRef,
      dependencies: [scrubLength, scrub, pinSpacing, respectReducedMotion],
      revertOnUpdate: true,
    },
  );

  return { sectionRef, timelineRef, progressRef };
}
