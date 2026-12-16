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
 * Marketing pages don't need this wrapper because their motion users
 * (hero-section, features-section, etc.) either:
 *   - call `useReducedMotion()`/`useMotionSafe()` internally, OR
 *   - have been migrated to CSS `.animate-*` utilities (see globals.css).
 *
 * Note: SpendArc's `src/components/providers.tsx` never had MotionConfig at
 * root pre-migration, so there's no MotionConfig to remove. This wrapper
 * adds the missing per-route MotionConfig coverage for the remaining
 * runtime-state motion users (dashboard shell, command palette, page-
 * transition, expense Reorder, KYB wizard AnimatePresence, etc.).
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
