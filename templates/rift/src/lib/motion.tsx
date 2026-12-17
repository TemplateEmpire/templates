"use client";

import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Returns `true` when the visitor has NOT enabled prefers-reduced-motion,
 * `false` when they have. Consumed by the orphan demo components
 * `TiltedCard` and `Magnetic` (cursor-tracking 3D tilt and magnetic pull)
 * to short-circuit imperative `useSpring` / `useMotionValue` updates that
 * the global CSS reduced-motion override and `MotionConfig` cannot reach.
 *
 * After the Motion → CSS-keyframes migration (see globals.css
 * `.animate-*` utilities), the previously-exported `MotionDiv`,
 * `MotionSection`, `MotionSpan`, and `SafeAnimatePresence` wrappers were
 * removed — they had zero consumers in this kit. If a downstream
 * component genuinely needs a reduced-motion-safe `motion.*` wrapper,
 * call `useReducedMotion()` from `motion/react` directly at the use
 * site (mirrors `magnetic.tsx`, `useTilt`, `useMagnetic`, navbar's
 * `layoutId` guard, and `page-transition.tsx`).
 */
export function useMotionSafe(): boolean {
  const shouldReduce = useReducedMotion();
  return !shouldReduce;
}
