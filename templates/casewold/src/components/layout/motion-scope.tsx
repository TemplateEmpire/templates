"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime
 * into the enclosing bundle. Mounting it at the root layout (via Providers)
 * forces every route — including motion-free legal / marketing pages — to
 * load that runtime. By scoping it to specific route layouts that actually
 * use raw `motion.*`, motion-free routes ship zero Motion in their initial
 * bundle.
 *
 * Use sites: `src/app/dashboard/layout.tsx`.
 *
 * Note: auth route layouts (`/login`, `/register`, `/forgot-password`)
 * intentionally do NOT mount MotionScope — those pages have zero Motion
 * usage and stay server-only to keep critical auth bundles minimal.
 *
 * Marketing pages don't need this wrapper because the surviving motion
 * users on marketing routes either (a) consume `useReducedMotion()`
 * directly (PageTransition, magnetic, tilted-card, blur-text, streaming-text,
 * border-glow, orb-bg, DashboardSidebar) — `useReducedMotion()` reads the
 * media query without needing a parent MotionConfig — or (b) have already
 * been migrated to CSS keyframes (see `.animate-fade-up`, `.animate-fade-in`,
 * `.animate-scale-in`, `.shiny-text` in globals.css).
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
