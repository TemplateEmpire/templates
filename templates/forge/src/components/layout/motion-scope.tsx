"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists (staged migration):
 *   Importing MotionConfig pulls ~120 KB of Motion's runtime into the
 *   enclosing bundle. The long-term goal is to scope MotionConfig only to
 *   route layouts that actually render raw `motion.*` (dashboard, auth) so
 *   motion-free routes (legal pages, plain marketing) can ship zero Motion
 *   in their initial bundle.
 *
 *   IMPORTANT: this wrapper does NOT change bundle inclusion on its own.
 *   `src/components/providers.tsx` still mounts a kit-wide `<MotionConfig>`
 *   at the root layout, so every route currently inherits the Motion
 *   runtime regardless of whether `MotionScope` is mounted. The bundle-
 *   shipping win only materialises once the root MotionConfig in
 *   `providers.tsx` is removed.
 *
 * Use sites: `src/app/dashboard/layout.tsx`, `src/app/login/layout.tsx`,
 * `src/app/register/layout.tsx`, `src/app/forgot-password/layout.tsx`.
 *
 * NOTE for Forge (Forge): the root MotionConfig stays for now because
 * Forge's marketing surface still has many raw `motion.*` users that don't
 * gate on their own `useReducedMotion()` (about-page, pricing-page,
 * status-page, contact, blog, security, careers, sections/cta-section,
 * sections/sdk-languages, sections/metrics-bar, sections/testimonials,
 * sections/contact-form, sections/contact-sidebar, etc.). Removing the
 * root MotionConfig requires converting all of those first. Wiring
 * `MotionScope` at the auth + dashboard layouts now makes the future
 * removal a one-line change in `providers.tsx`.
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
