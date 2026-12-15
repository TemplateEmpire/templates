"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export interface PathDrawOptions {
  /** Duration in seconds (default: 1.5) */
  duration?: number;
  /** Easing (default: "power2.inOut") */
  ease?: string;
  /** Delay before start (default: 0) */
  delay?: number;
  /** Trigger on scroll (default: true) */
  scrollTrigger?: boolean;
  /** Draw direction: "forward" | "reverse" (default: "forward") */
  direction?: "forward" | "reverse";
}

export function usePathDraw(options: PathDrawOptions = {}): RefObject<SVGSVGElement | null> {
  const { duration = 1.5, ease = "power2.inOut", delay = 0, scrollTrigger = true, direction = "forward" } = options;

  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const paths = ref.current.querySelectorAll("path, line, polyline, circle, rect, polygon");

      const triggers: ReturnType<typeof ScrollTrigger.create>[] = [];
      paths.forEach((path, i) => {
        const el = path as SVGGeometryElement;
        const length = el.getTotalLength ? el.getTotalLength() : 1000;

        gsap.set(el, {
          strokeDasharray: length,
          strokeDashoffset: direction === "forward" ? length : -length,
        });

        const tween = gsap.to(el, {
          strokeDashoffset: 0,
          duration,
          ease,
          delay: delay + i * 0.15,
          paused: scrollTrigger,
        });

        if (scrollTrigger) {
          triggers.push(
            ScrollTrigger.create({
              trigger: ref.current!,
              start: "top 80%",
              onEnter: () => tween.play(),
              once: true,
            }),
          );
        }
      });

      return () => triggers.forEach((t) => t.kill());
    },
    {
      scope: ref,
      dependencies: [duration, ease, delay, scrollTrigger, direction],
      revertOnUpdate: true,
    },
  );

  return ref;
}
