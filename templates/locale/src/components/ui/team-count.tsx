"use client";

import { useCountUp } from "@/hooks/use-count-up";

/**
 * Client component that renders the animated team count.
 * Extracted from Hero so Hero can be a Server Component (no "use client"),
 * which prevents React hydration from delaying the LCP paint.
 */
export function TeamCount() {
  const teamCount = useCountUp({ end: 12000, duration: 2200, suffix: "+", useLocale: true });

  return (
    <span ref={teamCount.ref} className="tabular-nums font-semibold text-foreground">
      {teamCount.formattedValue}
    </span>
  );
}
