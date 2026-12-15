"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime
 * into the enclosing bundle. Mounting it at the root layout (via Providers)
 * forces every route — including motion-free legal / marketing pages — to
 * load that runtime. By scoping it to specific route layouts (dashboard)
 * that actually use raw `motion.*`, motion-free routes ship zero Motion in
 * their initial bundle.
 *
 * Use site: `src/app/dashboard/layout.tsx` (the dashboard shell, command
 * palette, settings tab indicator and threat-feed/triage/vulnerabilities/
 * compliance/empty pages all use raw `motion.*` for layoutId, AnimatePresence
 * or whileInView entry animations).
 *
 * Marketing pages don't need this wrapper because their motion users
 * (`hero`, `pricing-page` and the `lib/gsap-toolkit/page-transition`
 * wrapper) all call `useReducedMotion()` directly, and the rest of the
 * marketing surface has been migrated to CSS keyframes (see globals.css
 * `.animate-*` utilities).
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
