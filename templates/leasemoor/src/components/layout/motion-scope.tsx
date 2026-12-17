"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime into
 * the enclosing bundle. Mounting it at the root layout (via Providers) forces
 * every route — including motion-free legal / marketing pages — to load that
 * runtime. By scoping it to the specific component trees that actually use raw
 * `motion.*`, motion-free routes ship zero Motion in their initial bundle.
 *
 * - `src/components/layout/site-shell.tsx` — wraps the marketing surface because
 *   the navbar's mobile menu uses raw `motion.*` + AnimatePresence.
 * - `src/app/dashboard/layout.tsx` — DashboardShell / DashboardNav use raw
 *   `motion.*`, `AnimatePresence`, and `layoutId` for dropdowns, drawers, and
 *   the active-tab indicator.
 *
 * Note: auth route layouts (`/login`, `/register`, `/forgot-password`)
 * intentionally do NOT mount MotionScope — those pages have zero raw `motion.*`
 * usage and stay server-only to keep critical auth bundles minimal (no ~120 KB
 * motion/react runtime).
 *
 * Marketing components that still use raw `motion.*` directly (hero parallax,
 * etc.) sit inside SiteShell so they inherit this MotionConfig.
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
