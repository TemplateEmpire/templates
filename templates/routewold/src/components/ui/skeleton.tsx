import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * **Decorative by default.** Each Skeleton is `aria-hidden="true"` so it never
 * speaks. Wrap the composition (e.g. the app's `loading.tsx` boundary) in a
 * single `role="status" aria-label="Loading …"` container instead, so assistive
 * tech announces the load state once, not per block.
 *
 * **Shimmer** is wired via the `.skeleton-block::before` rule in `globals.css`
 * (Tailwind v4's `before:` utility prefix can't bind a keyframe animation to a
 * non-Tailwind-native class) and is gated by `@media (prefers-reduced-motion:
 * no-preference)` so reduced-motion users get a static, accent-tinted
 * placeholder — matching the kit's global reduced-motion strategy.
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("skeleton-block rounded-md", className)}
      {...props}
      // Spread LAST so consumers can't accidentally override the
      // decorative contract by passing aria-hidden={false}. Wrap the
      // composition in a single role="status" container if you need
      // an assistive-tech announcement.
      aria-hidden="true"
    />
  );
}
