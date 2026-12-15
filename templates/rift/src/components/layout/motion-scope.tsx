"use client";

import { MotionConfig } from "motion/react";

/**
 * Tiny Client-Component wrapper around <MotionConfig reducedMotion="user">.
 *
 * Why this exists: importing MotionConfig pulls ~120 KB of Motion's runtime
 * into the enclosing bundle. Mounting it at the root layout (via Providers)
 * forces every route to load that runtime. By scoping it to the dashboard —
 * which has the heaviest Motion footprint via DashboardSidebar's `layoutId`
 * + `AnimatePresence` — we avoid pulling MotionConfig into routes that don't
 * need it.
 *
 * Use site: `src/app/dashboard/layout.tsx`.
 *
 * Note: marketing routes still bundle Motion because the shared Navbar
 * imports `motion/react` for its `layoutId` underline, and other marketing
 * components (page-transition, blur-text, magnetic, tilted-card,
 * text-scramble, useTilt, useMagnetic) use raw `motion.*` too. Those
 * components all call `useReducedMotion()` directly, so they remain
 * reduced-motion safe even without a parent `MotionConfig`. The auth
 * route tree (login / register / forgot-password) is genuinely motion-free
 * — those layouts are server-only and don't wrap with MotionScope.
 */
export function MotionScope({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
