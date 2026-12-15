"use client";

import { useEffect, useRef } from "react";
import { useInView, animate } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface NumberTickerProps {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}

export function NumberTicker({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  duration = 1.8,
  className,
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const motionSafe = useMotionSafe();

  useEffect(() => {
    if (!isInView || !ref.current) return;
    const el = ref.current;
    // Reduced-motion users get the final value immediately (no count-up).
    // Writing it here before the early return avoids leaving the span stuck
    // on the "0" fallback — critical for clinical stats that must read true.
    if (!motionSafe) {
      el.textContent = prefix + value.toFixed(decimals) + suffix;
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: [0.25, 0.46, 0.45, 0.94],
      onUpdate(v) {
        el.textContent = prefix + v.toFixed(decimals) + suffix;
      },
    });
    return () => controls.stop();
  }, [isInView, motionSafe, value, suffix, prefix, decimals, duration]);

  return (
    <span ref={ref} className={cn(className)}>
      {prefix}{decimals > 0 ? (0).toFixed(decimals) : "0"}{suffix}
    </span>
  );
}
