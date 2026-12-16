"use client";

import { useCountUp } from "@/hooks/use-count-up";

interface StatValueProps {
  /** Target number to count to */
  end: number;
  /** Number of decimal places. Default 0 */
  decimals?: number;
  /** Prefix string (e.g. "$"). Default "" */
  prefix?: string;
  /** Suffix string (e.g. "+", "%", "★", " hrs"). Default "" */
  suffix?: string;
  /** Animation duration in ms. Default 2000 */
  duration?: number;
  /** Use locale formatting (commas in large numbers). Default true */
  useLocale?: boolean;
  className?: string;
}

/**
 * Animated stat counter — small client wrapper around `useCountUp` so
 * a server-rendered stats bar can include a viewport-triggered count-up
 * per item without converting the whole page to a client component.
 *
 * Used by:
 *   - `src/app/about/page.tsx` (about-page stats grid)
 *
 * The homepage hero (`src/components/sections/hero.tsx`) calls
 * `useCountUp` directly because it is already a client component and
 * does not need the wrapper indirection.
 */
export function StatValue({
  end,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 2000,
  useLocale = true,
  className,
}: StatValueProps) {
  const ticker = useCountUp({ end, decimals, prefix, suffix, duration, useLocale });
  return (
    <span ref={ticker.ref} className={className}>
      {ticker.formattedValue}
    </span>
  );
}
