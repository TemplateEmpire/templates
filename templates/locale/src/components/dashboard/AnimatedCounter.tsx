/* AnimatedCounter — LCP-safe number ticker for dashboard KPIs.
 *
 * Critical pitfall guards (P522 / P523):
 *   - SSR HTML renders the FINAL value (formatted), not "0", so when the
 *     component is the LCP candidate the browser measures the real text.
 *   - On mobile (<640px) and when prefers-reduced-motion is set, we skip
 *     the count-up animation entirely — the SSR value is already the final
 *     value, so there's nothing to animate from.
 *   - Animation runs only when the element scrolls into view AND we're on
 *     desktop AND motion is allowed. A 3-second IO-failure timeout guarantees
 *     the displayed value is correct even if IO never fires.
 */
"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedCounterProps {
  value: number;
  /** Decimal places. Default 0. */
  decimals?: number;
  /** String before the number (e.g. "$"). */
  prefix?: string;
  /** String after the number (e.g. "%", "K+"). */
  suffix?: string;
  /** Use locale formatting (commas) when decimals === 0. Default true. */
  useLocale?: boolean;
  /** Animation duration in ms. Default 1500. */
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

function formatNumber(value: number, decimals: number, useLocale: boolean): string {
  const fixed = value.toFixed(decimals);
  if (useLocale && decimals === 0) {
    return Number(fixed).toLocaleString("en-US");
  }
  return fixed;
}

export function AnimatedCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  useLocale = true,
  duration = 1500,
  className,
  style,
}: AnimatedCounterProps) {
  const finalText = `${prefix}${formatNumber(value, decimals, useLocale)}${suffix}`;
  const ref = useRef<HTMLSpanElement | null>(null);
  // SSR + initial client render = final value. Critical for LCP and for the
  // reduced-motion / mobile branches below where we never animate.
  const [display, setDisplay] = useState<string>(finalText);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Skip animation: reduced motion or narrow viewport. The setDisplay below
    // is a legitimate sync from external (matchMedia) source to UI state — the
    // documented exception to react-hooks/set-state-in-effect. Snapping is
    // also a no-op when display already equals finalText (initial state), so
    // no extra render cost in the common path.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.matchMedia("(max-width: 640px)").matches;
    if (reduced || narrow) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- snap-to-final-value on reduced-motion / mobile is the documented exception
      setDisplay(finalText);
      return;
    }

    let rafId = 0;
    let cancelled = false;
    let started = false;

    const animate = () => {
      if (started) return;
      started = true;
      // Reset to 0 only at the moment animation starts. Prior renders displayed
      // the final value so LCP fires immediately at SSR/CSS load time.
      const startTime = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = value * eased;
        setDisplay(`${prefix}${formatNumber(current, decimals, useLocale)}${suffix}`);
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(finalText);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);

    // Safety: if the IO never fires (parent display:none, off-screen forever,
    // tab buried in a hidden section), still ensure the final value is rendered
    // — which it already is, so this is a no-op safety belt for future changes.
    const safetyTimeout = window.setTimeout(() => {
      if (!started) setDisplay(finalText);
    }, 3000);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.clearTimeout(safetyTimeout);
    };
  }, [value, decimals, prefix, suffix, useLocale, duration, finalText]);

  return (
    <span ref={ref} className={className} style={style}>
      {display}
    </span>
  );
}
