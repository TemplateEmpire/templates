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
  // `triggered` is a ref, not state — flipping it must not re-run the
  // outer effect, otherwise cleanup cancels the just-scheduled rAF one
  // tick after the IntersectionObserver fires.
  const triggeredRef = useRef(false);
  // Track the active rAF so the effect cleanup can cancel it on unmount —
  // otherwise StatCards that navigate away mid-animation keep setState'ing
  // on a dead component until progress reaches 1.
  const rafRef = useRef<number | null>(null);

  const ref = useCallback((el: HTMLElement | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (triggeredRef.current) return;

    const cancelRaf = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      triggeredRef.current = true;
      rafRef.current = requestAnimationFrame(() => {
        setRawValue(end);
        rafRef.current = null;
      });
      return cancelRaf;
    }

    const animate = () => {
      triggeredRef.current = true;
      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setRawValue(start + (end - start) * eased);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    if (!triggerOnView) {
      animate();
      return cancelRaf;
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
      cancelRaf();
    };
  }, [end, start, duration, triggerOnView, node]);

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
