'use client';

import { useEffect } from 'react';

/**
 * Initialises Lenis smooth scrolling on the landing page.
 * Respects prefers-reduced-motion automatically.
 * Lenis is imported dynamically inside useEffect to avoid adding it to the initial JS bundle.
 */
export function SmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let destroyed = false;
    let lenisInstance: InstanceType<typeof import('lenis').default> | null = null;

    import('lenis').then(({ default: Lenis }) => {
      if (destroyed) return;

      lenisInstance = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        touchMultiplier: 2,
      });

      function raf(time: number) {
        if (destroyed) return;
        lenisInstance?.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    });

    return () => {
      destroyed = true;
      lenisInstance?.destroy();
    };
  }, []);

  return null;
}
