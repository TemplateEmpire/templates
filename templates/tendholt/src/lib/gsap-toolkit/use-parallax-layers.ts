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
      // Capture in a local const so TS narrowing survives the forEach
      // closure (otherwise containerRef.current! non-null assertions are
      // needed for the nested calls).
      const root = containerRef.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.innerWidth < 768) return; // Mobile static mode

      layers.forEach((layer) => {
        const elements = root.querySelectorAll(layer.selector);
        if (!elements.length) return;

        const yDistance = layer.speed * 100;
        const xDistance = (layer.speedX ?? 0) * 100;

        gsap.fromTo(
          elements,
          { y: -yDistance, x: -xDistance },
          {
            y: yDistance,
            x: xDistance,
            ease: "none",
            scrollTrigger: {
              trigger: root,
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
