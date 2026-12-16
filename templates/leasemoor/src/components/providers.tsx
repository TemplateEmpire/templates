"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useMotionSafe } from "@/lib/motion";

/**
 * Root providers — Lenis smooth-scroll only.
 *
 * <MotionConfig reducedMotion="user"> used to live here. It was hoisted
 * to specific route layouts and component shells that actually use raw
 * `motion.*`:
 *
 *   - <SiteShell>  (src/components/layout/site-shell.tsx) — wraps the
 *     marketing surface because <Navbar> still uses raw motion +
 *     AnimatePresence for the mobile menu.
 *   - /dashboard layout (src/app/dashboard/layout.tsx) — DashboardShell /
 *     DashboardNav use AnimatePresence, layoutId, and motion.* for
 *     sidebar / dropdowns / page-transition.
 *
 * /login, /register, /forgot-password layouts are intentionally Motion-
 * free and kept server-only — they ship zero motion/react runtime so
 * critical auth-page bundles stay minimal. If a developer adds raw motion.*
 * to an auth surface later, they can wrap the relevant tree in
 * <MotionScope> at that point.
 *
 * Marketing legal/info routes (privacy, terms, dmca, cookie-policy,
 * etc.) inherit MotionScope via SiteShell because <Navbar> still uses
 * raw motion. A future pass that CSS-converts the navbar mobile menu
 * can drop the SiteShell wrapper for a marketing-side bundle win.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  const motionSafe = useMotionSafe();

  useEffect(() => {
    if (!motionSafe) return;
    const lenis = new Lenis({ autoRaf: true });
    return () => {
      lenis.destroy();
    };
  }, [motionSafe]);

  return <>{children}</>;
}
