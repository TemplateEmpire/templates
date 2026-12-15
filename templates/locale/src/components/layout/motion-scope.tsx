"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Intent: ultimately scope Motion's runtime to the specific route layouts
 * that actually use raw `motion.*` (today: dashboard). Importing MotionConfig
 * pulls ~120 KB of Motion's runtime into the enclosing bundle, so once the
 * root MotionConfig in `src/components/providers.tsx` is removed, motion-free
 * routes (legal, marketing, contact, integrations, blog) will ship zero
 * Motion in their initial bundle.
 *
 * Status today: this wrapper mainly prepares for that migration. The root
 * Providers component still mounts a global `<MotionConfig>` because the
 * marketing Navbar uses a `layoutId` shared-layout transition (raw motion.*)
 * on every route. The bundle-size win above only materialises once that
 * root MotionConfig is dropped
 * (plain conditional render + CSS transitions, no Motion).
 *
 * Use sites: `src/app/dashboard/layout.tsx`. (Auth route layouts —
 * login / register / forgot-password — were dropped from this list:
 * their route trees contain no raw `motion.*` imports, so wrapping them
 * would only force the Motion runtime into auth bundles for no benefit.
 * They sit under the root MotionConfig and inherit `reducedMotion="user"`
 * from there. The marketing sections themselves have already been
 * migrated to CSS keyframes — see the `.animate-*` utility classes in
 * globals.css.)
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
