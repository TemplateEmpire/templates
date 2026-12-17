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
 * Premium micro-interaction that vibecoders never implement.
 */
export function NumberTicker({ value, prefix = "", suffix = "", duration = 2, className = "", decimals = 0 }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const prefersReduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) {
        el.textContent = `${prefix}${formatNumber(value, decimals)}${suffix}`;
        return;
      }

      const rect = el.getBoundingClientRect();
      const alreadyInView = rect.top < window.innerHeight && rect.bottom > 0;

      // Already visible on mount — SSR has already rendered the correct final
      // value. Starting a tween from 0 would overwrite it, creating a flash.
      // Leave the static value in place; the user has already seen it.
      if (alreadyInView) return;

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
    {
      scope: ref,
      dependencies: [value, prefix, suffix, duration, decimals],
      revertOnUpdate: true,
    },
  );

  // Render the final formatted value as initial text. The eye sees the
  // count-up animation (which overwrites textContent on each frame), but
  // SSR / no-JS / assistive tech read the truthful target value.
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatNumber(value, decimals)}
      {suffix}
    </span>
  );
}

function formatNumber(n: number, decimals: number): string {
  if (decimals > 0) return n.toFixed(decimals);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}
