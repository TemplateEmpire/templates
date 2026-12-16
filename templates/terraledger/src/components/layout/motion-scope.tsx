"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime
 * into the enclosing bundle. Mounting it at the root layout (via Providers)
 * forces every route — including motion-free legal / marketing pages — to
 * load that runtime. By scoping it to specific route layouts (dashboard,
 * auth) that actually use raw `motion.*`, motion-free routes ship zero
 * Motion in their initial bundle.
 *
 * Use sites: `src/app/dashboard/layout.tsx`, `src/app/register/layout.tsx`,
 * `src/app/forgot-password/layout.tsx`. (The login route owns no motion/react
 * usage, so its layout has no MotionScope wrapper.)
 *
 * Marketing pages don't need this wrapper because their motion users
 * (about-counters, pricing-plans) already call `useReducedMotion()`
 * directly, and the rest of the marketing surface has been migrated to
 * CSS keyframes (see globals.css `.animate-*` utilities).
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
