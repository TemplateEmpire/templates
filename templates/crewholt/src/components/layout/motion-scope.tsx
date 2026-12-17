"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime
 * into the enclosing bundle. Mounting it at the root layout (via Providers)
 * forces every route — including legal / auth pages that mount no
 * `motion.*` or `AnimatePresence` — to load that runtime. By scoping it to
 * the surfaces that actually use raw `motion.*` (dashboard shell +
 * marketing Navbar mobile menu), other routes ship no `MotionConfig` /
 * `motion.*` / `AnimatePresence` in their initial bundle.
 *
 * (Note: the root layout still pulls a tiny slice of `motion/react` via
 * `CursorGlow` → `useMotionSafe` → `useReducedMotion`, a pure hook that
 * reads `prefers-reduced-motion`. The hook is negligible compared to the
 * full Motion animation engine — the saving is from removing the engine,
 * not the hook.)
 *
 * Use sites:
 * - `src/app/dashboard/layout.tsx` — DashboardShell + DashboardNav use raw
 *   motion.* (AnimatePresence mobile sidebar, layoutId active indicator,
 *   user-menu dropdown).
 * - `src/components/layout/site-shell.tsx` — wraps the marketing surface
 *   because Navbar's mobile menu uses AnimatePresence + motion.div.
 *
 * Auth pages (login, register, forgot-password) use the GSAP-driven
 * `PageEntrance` component and contain no raw motion.* — they don't need
 * this wrapper.
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
