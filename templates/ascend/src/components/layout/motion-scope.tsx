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
 * Use sites: `src/app/dashboard/layout.tsx` — the dashboard shell
 * (DashboardShell, DashboardNav) still uses raw `motion.*` for runtime-
 * state animations (AnimatePresence, layoutId, theme slider spring).
 *
 * Marketing pages don't need this wrapper because their entry animations
 * have been migrated to CSS keyframes (see globals.css `.animate-*`
 * utilities). Auth pages (login, register, forgot-password) and the
 * portal layout are server components with no motion at all.
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
