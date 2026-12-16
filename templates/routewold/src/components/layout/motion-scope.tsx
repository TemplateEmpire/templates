"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime
 * into the enclosing bundle. Mounting it at the root layout (via Providers)
 * forces every route — including motion-free legal / marketing pages — to
 * load that runtime. By scoping it to specific route layouts (dashboard,
 * driver-portal) that actually use raw `motion.*`, motion-free routes ship
 * zero Motion in their initial bundle.
 *
 * Use sites: `src/app/app/layout.tsx`, `src/app/driver-portal/layout.tsx`.
 *
 * Marketing pages do NOT wrap in MotionScope. The few remaining marketing
 * Motion users (pricing-preview, pricing-selector, faq) rely on:
 *   1. The global `prefers-reduced-motion: reduce` safety net in
 *      `globals.css`, which zeroes animation/transition duration AND delay
 *      for every CSS animation/transition on the page (including the
 *      compositor-level transforms Motion uses under the hood for
 *      `layoutId` morphs and `AnimatePresence` height changes).
 *   2. Motion's own internal `useReducedMotion()` detection — even without
 *      `MotionConfig reducedMotion="user"`, Motion respects the media
 *      query for spring/tween animations on layout transitions.
 * The rest of the marketing surface has been migrated to CSS keyframes
 * (see globals.css `.animate-*` utilities) and ships zero Motion runtime.
 *
 * The auth routes (login, register, forgot-password) ship zero motion —
 * they have no layout wrapper and stay server-only to keep critical auth
 * bundles minimal.
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
