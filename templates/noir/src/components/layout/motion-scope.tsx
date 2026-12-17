"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Current status: this kit still mounts <MotionConfig> at the root (see
 * `src/components/providers.tsx`) because <PageTransition>, <SiteHeader>'s
 * AnimatePresence mobile nav, and the lazy-loaded <CartDrawer> all use raw
 * `motion.*` and rely on the root config for reduced-motion safety. None of
 * those auth routes have a `layout.tsx` today — they ship only `page.tsx` — so
 * listing them as use sites would be misleading.
 *
 * Why the wrapper exists at all: importing MotionConfig pulls ~120 KB of
 * Motion's runtime into the enclosing bundle. Scoping it to specific route
 * layouts that actually use raw `motion.*` (rather than the root) lets
 * motion-free routes ship zero Motion in their initial bundle. Marketing entry
 * animations have already been migrated to CSS keyframes (see globals.css
 * `.animate-*` utilities + the <Reveal> pure-CSS wrapper).
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
