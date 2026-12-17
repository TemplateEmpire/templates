"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface CounterProps {
  /** Target number to count to */
  value: number;
  /** Duration in ms (default 1200) */
  duration?: number;
  /** Prefix like "$" */
  prefix?: string;
  /** Suffix like "+" or "%" */
  suffix?: string;
  /** Format with commas (default true) */
  format?: boolean;
  /** CSS class for the wrapper */
  className?: string;
}

export function Counter({
  value,
  duration = 1200,
  prefix = "",
  suffix = "",
  format = true,
  className,
}: CounterProps) {
  const prefersReduced = useReducedMotion();
  const [count, setCount] = useState(0);
  const display = prefersReduced ? value : count;
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (prefersReduced) return;

    const el = ref.current;
    if (!el || hasAnimated.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;

        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(eased * value));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  const formatted = format
    ? display.toLocaleString("en-US")
    : String(display);

  return (
    <span ref={ref} className={className}>
      {prefix}{formatted}{suffix}
    </span>
  );
}
