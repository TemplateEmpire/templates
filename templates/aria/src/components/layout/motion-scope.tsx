"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime
 * into the enclosing bundle. Mounting it at the root layout (via Providers)
 * forces every route, including motion-free legal / marketing pages, to
 * load that runtime. By scoping it to specific route layouts (dashboard)
 * that actually use raw `motion.*`, motion-free routes ship zero Motion in
 * their initial bundle.
 *
 * Use sites: `src/app/dashboard/layout.tsx`.
 *
 * Marketing pages don't need this wrapper because their motion users
 * (`sections/statement.tsx`, `sections/pricing.tsx`, `app/pricing/page.tsx`)
 * either:
 *   (a) already call `useMotionPreference()` / `useReducedMotion()` and gate
 *       their motion props on the result, OR
 *   (b) have been migrated to the CSS keyframe utilities defined in
 *       `globals.css` (see `.animate-fade-up`, `.animate-fade-in`,
 *       `.animate-scale-in`).
 *
 * The auth routes (login, register, forgot-password) ship as flat pages
 * with no `layout.tsx`. None of them import raw `motion.*`, so they
 * don't need a wrapper either.
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
