"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface CountUpOptions {
  /** Target number to count to */
  end: number;
  /** Starting value. Default 0 */
  start?: number;
  /** Animation duration in ms. Default 2000 */
  duration?: number;
  /** Number of decimal places. Default 0 */
  decimals?: number;
  /** Prefix string (e.g. "$"). Default "" */
  prefix?: string;
  /** Suffix string (e.g. "+", "%"). Default "" */
  suffix?: string;
  /** Only animate when element scrolls into view. Default true */
  triggerOnView?: boolean;
  /** Use locale number formatting (commas). Default true */
  useLocale?: boolean;
}

/**
 * Animated number counter with easing.
 * Returns { ref, formattedValue, rawValue }.
 * Attach `ref` to the element — animation starts when it enters the viewport.
 */
export function useCountUp(options: CountUpOptions) {
  const {
    end,
    start = 0,
    duration = 2000,
    decimals = 0,
    prefix = "",
    suffix = "",
    triggerOnView = true,
    useLocale = true,
  } = options;

  const [node, setNode] = useState<HTMLElement | null>(null);
  // Initial state is `end` so the server-rendered HTML and the first client
  // paint show the final KPI value (correct for crawlers, screen readers,
  // and JS-blocked clients). When the element enters the viewport the
  // animate() function resets to `start` and animates toward `end`
  // (direction follows the sign of `end - start`, so this hook supports
  // both count-up and count-down).
  const [rawValue, setRawValue] = useState(end);
  const [triggered, setTriggered] = useState(false);
  const rafRef = useRef<number | null>(null);

  const ref = useCallback((el: HTMLElement | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (triggered) return;

    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rafRef.current = requestAnimationFrame(() => {
        setRawValue(end);
        setTriggered(true);
      });
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }

    const animate = () => {
      setTriggered(true);
      // Reset to `start` before the first tick. Initial state is `end`
      // (for SSR correctness) so without this reset the animation would
      // start from `end` and produce no visible movement.
      setRawValue(start);
      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setRawValue(start + (end - start) * eased);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    if (!triggerOnView) {
      animate();
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }

    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [end, start, duration, triggerOnView, node, triggered]);

  const format = (n: number) => {
    const fixed = n.toFixed(decimals);
    if (useLocale && decimals === 0) {
      // Explicit 'en-US' locale so SSR and client output agree.
      // Node's Intl default and the browser locale can disagree (e.g.
      // en-US "10,000" vs de-DE "10.000"), triggering hydration
      // warnings. Developers can change this string for non-US markets.
      return Number(fixed).toLocaleString('en-US');
    }
    return fixed;
  };

  const formattedValue = `${prefix}${format(rawValue)}${suffix}`;

  return { ref, formattedValue, rawValue };
}
