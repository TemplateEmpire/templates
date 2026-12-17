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
  /**
   * When true, large integers are abbreviated to K / M (e.g. "14.2K").
   * Default false — renders "14,200" via toLocaleString.
   */
  readonly compact?: boolean;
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
  compact = false,
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const prefersReduced = globalThis.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced) {
        el.textContent = `${prefix}${formatNumber(value, decimals, compact)}${suffix}`;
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
            ref.current.textContent = `${prefix}${formatNumber(counter.val, decimals, compact)}${suffix}`;
          }
        },
      });
    },
    { scope: ref }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}0{suffix}
    </span>
  );
}

function formatNumber(n: number, decimals: number, compact: boolean): string {
  if (decimals > 0) return n.toFixed(decimals);
  if (compact) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  }
  return Math.round(n).toLocaleString("en-US");
}
