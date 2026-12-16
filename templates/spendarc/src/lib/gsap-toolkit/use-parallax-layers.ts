"use client";

import { useEffect, useRef, type RefObject } from "react";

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

/**
 * Scroll-linked parallax for hero video/overlay layers. The GSAP + ScrollTrigger
 * payload (~50 KB gzipped) is dynamic-imported from inside the effect so it
 * never enters the initial chunk — mobile and reduced-motion viewports early-
 * return before the import fires.
 */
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

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 639px)").matches) return;

    let cancelled = false;
    const cleanups: (() => void)[] = [];

    void (async () => {
      const gsapModule = await import("@/lib/gsap");
      const { gsap } = gsapModule;
      type ScrollTriggerInstance = ReturnType<typeof gsapModule.ScrollTrigger.create>;
      if (cancelled || !node.isConnected) return;

      layers.forEach((layer) => {
        const elements = node.querySelectorAll(layer.selector);
        if (!elements.length) return;

        const yDistance = layer.speed * 100;
        const xDistance = (layer.speedX ?? 0) * 100;

        const tween = gsap.fromTo(
          elements,
          { y: -yDistance, x: -xDistance },
          {
            y: yDistance,
            x: xDistance,
            ease: "none",
            scrollTrigger: {
              trigger: node,
              start,
              end,
              scrub,
              invalidateOnRefresh: true,
            },
          },
        );
        cleanups.push(() => {
          const st = tween.scrollTrigger as ScrollTriggerInstance | undefined;
          st?.kill();
          tween.kill();
        });
      });
    })();

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, [layers, start, end, scrub]);

  return containerRef;
}
