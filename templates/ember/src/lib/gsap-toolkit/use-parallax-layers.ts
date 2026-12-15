"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

export interface ParallaxLayerConfig {
  /** CSS selector within the container */
  selector: string;
  /** Speed multiplier (-1 to 1). Negative = moves opposite to scroll. (default: 0) */
  speed: number;
  /** Optional horizontal parallax */
  speedX?: number;
}

export interface ParallaxOptions {
  layers: ParallaxLayerConfig[];
  /** Start trigger (default: "top bottom") */
  start?: string;
  /** End trigger (default: "bottom top") */
  end?: string;
  /** Scrub smoothing (default: true) */
  scrub?: number | boolean;
}

export function useParallaxLayers(
  options: ParallaxOptions,
): RefObject<HTMLElement | null> {
  const {
    layers,
    start = "top bottom",
    end = "bottom top",
    scrub = true,
  } = options;

  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      layers.forEach((layer) => {
        const elements =
          containerRef.current!.querySelectorAll(layer.selector);
        if (!elements.length) return;

        const yDistance = layer.speed * 100;
        const xDistance = (layer.speedX ?? 0) * 100;

        /* gsap.to, not fromTo: elements must start at their natural CSS
           position so there is no visual offset at scrollY=0. fromTo
           applies the FROM state immediately on mount — before any scroll
           has occurred — which shifts elements away from their layout
           position on first paint. */
        gsap.set(elements, { y: 0, x: 0 });
        gsap.to(
          elements,
          {
            y: yDistance * 2,
            x: xDistance * 2,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current!,
              start,
              end,
              scrub,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    },
    { scope: containerRef },
  );

  return containerRef;
}
