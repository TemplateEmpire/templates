"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export interface ScrollPinOptions {
  /** Scroll distance as percentage of viewport height (default: "+=200%") */
  scrubLength?: string;
  /** Scrub smoothing (0 = instant, 1 = smooth. Default: 0.5) */
  scrub?: number;
  /** Pin spacing (default: true) */
  pinSpacing?: boolean;
  /** Anticipate pin to reduce jump (default: 1) */
  anticipatePin?: number;
  /** Disable when reduced motion is preferred */
  respectReducedMotion?: boolean;
}

interface ScrollPinReturn {
  sectionRef: RefObject<HTMLElement | null>;
  timelineRef: RefObject<gsap.core.Timeline | null>;
  getProgress: () => number;
}

export function useScrollPin(options: ScrollPinOptions = {}): ScrollPinReturn {
  const {
    scrubLength = "+=200%",
    scrub = 0.5,
    pinSpacing = true,
    anticipatePin = 1,
    respectReducedMotion = true,
  } = options;

  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline>(null);
  const progressRef = useRef(0);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      if (
        respectReducedMotion &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: scrubLength,
          pin: true,
          pinType: "fixed",
          pinSpacing,
          anticipatePin,
          scrub,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        },
      });

      timelineRef.current = tl;

      requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    { scope: sectionRef },
  );

  /* ---------- safe public accessor (read .current in event handlers / effects, not during render) ---------- */
  const getProgress = () => progressRef.current;

  return { sectionRef, timelineRef, getProgress };
}
