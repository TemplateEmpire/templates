"use client";

import { type ReactNode, useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePathname } from "next/navigation";

interface PageTransitionProps {
  children: ReactNode;
  /** Transition variant: "fade" | "slideUp" | "slideLeft" | "crossfade" (default: "fade") */
  variant?: "fade" | "slideUp" | "slideLeft" | "crossfade";
  /** Duration in seconds (default: 0.4) */
  duration?: number;
}

const VARIANTS = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  },
  slideLeft: {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 },
  },
  crossfade: {
    initial: { opacity: 0, scale: 0.98 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.02 },
  },
};

export function PageTransition({
  children,
  variant = "fade",
  duration = 0.4,
}: PageTransitionProps) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  // hasMounted flips true once after the very first client paint and stays
  // true through every subsequent navigation. The first render (SSR /
  // hydration) keeps `initial={false}` so the static HTML stays visible
  // without a flash; every navigation after that runs the entry animation
  // because the parent component (not the keyed child) owns the flag.
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    // Intentional SSR-safe hydration gate — flip once on mount so the
    // first paint matches the server's `initial={false}` while subsequent
    // navigations still run the entry animation. The
    // `react-hooks/set-state-in-effect` rule is disabled project-wide in
    // eslint.config.mjs because this hydration pattern is the canonical
    // way to gate first-paint motion against SSR/client mismatch.
    setHasMounted(true);
  }, []);

  const v = VARIANTS[variant];
  // Speed gate only. The `animate` target is constant so the rendered
  // inline-style shape is identical regardless of reduced-motion state,
  // preventing SSR/client computed-style drift.
  const shouldAnimate = !prefersReduced;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={hasMounted ? v.initial : false}
        animate={v.animate}
        exit={v.exit}
        transition={shouldAnimate ? { duration, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
