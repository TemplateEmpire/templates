/* Animated number counter — wraps useCountUp for inline use anywhere.
 * Animates from 0 to `value` when the element scrolls into view. */
"use client";

import { useCountUp } from "@/hooks/use-count-up";

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
  /** Trigger immediately rather than on viewport entry */
  triggerOnView?: boolean;
}

export function AnimatedCounter({
  value,
  prefix,
  suffix,
  decimals = 0,
  duration = 1600,
  className,
  style,
  triggerOnView = true,
}: AnimatedCounterProps) {
  const { ref, formattedValue } = useCountUp({
    end: value,
    prefix,
    suffix,
    decimals,
    duration,
    triggerOnView,
  });
  return <span ref={ref} className={className} style={style}>{formattedValue}</span>;
}
