"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

export interface ScrubTimelineOptions {
  /** Start position (default: "top bottom") */
  start?: string;
  /** End position (default: "bottom top") */
  end?: string;
  /** Scrub smoothing (default: 1) */
  scrub?: number | boolean;
}

interface ScrubTimelineReturn {
  containerRef: RefObject<HTMLElement | null>;
  timelineRef: RefObject<gsap.core.Timeline | null>;
}

export function useScrubTimeline(options: ScrubTimelineOptions = {}): ScrubTimelineReturn {
  const { start = "top bottom", end = "bottom top", scrub = 1 } = options;

  const containerRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start,
          end,
          scrub,
          invalidateOnRefresh: true,
        },
      });

      timelineRef.current = tl;
    },
    {
      scope: containerRef,
      dependencies: [start, end, scrub],
      revertOnUpdate: true,
    },
  );

  return { containerRef, timelineRef };
}
