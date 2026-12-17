"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

interface NumberTickerProps {
  readonly value: number;
  readonly prefix?: string;
  readonly suffix?: string;
  readonly duration?: number;
  readonly className?: string;
  readonly decimals?: number;
}

/**
 * GSAP-powered animated number counter.
 * Counts from 0 to `value` with snap rounding, triggered on scroll into view.
 */
export function NumberTicker({
  value,
  prefix = "",
  suffix = "",
  duration = 2,
  className = "",
  decimals = 0,
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const prefersReduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      // Skip counter animation on mobile — avoids LCP penalty from 0→final-value transition
      const isMobile = !globalThis.matchMedia?.("(min-width: 640px)").matches;

      if (prefersReduced || isMobile) {
        el.textContent = `${prefix}${formatNumber(value, decimals)}${suffix}`;
        return;
      }

      const counter = { val: 0 };
      gsap.to(counter, {
        val: value,
        duration,
        ease: "power2.out",
        snap: { val: decimals > 0 ? 1 / 10 ** decimals : 1 },
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = `${prefix}${formatNumber(counter.val, decimals)}${suffix}`;
          }
        },
      });
    },
    { scope: ref }
  );

  // Render final value in static HTML — ensures LCP is measured at SSR paint time,
  // not when the GSAP counter animation reaches its target value.
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}{formatNumber(value, decimals)}{suffix}
    </span>
  );
}

function formatNumber(n: number, decimals: number): string {
  if (decimals > 0) return n.toFixed(decimals);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}
