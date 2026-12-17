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
  // Track whether we've navigated client-side. The first render (SSR/hydration)
  // skips the entry animation so static HTML stays visible without a flash.
  const [hasNavigated, setHasNavigated] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  useEffect(() => {
    if (pathname !== prevPath) {
      queueMicrotask(() => {
        setHasNavigated(true);
        setPrevPath(pathname);
      });
    }
  }, [pathname, prevPath]);

  const v = VARIANTS[variant];
  const shouldAnimate = !prefersReduced;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={shouldAnimate && hasNavigated ? v.initial : false}
        animate={shouldAnimate ? v.animate : { opacity: 1 }}
        exit={shouldAnimate ? v.exit : undefined}
        transition={shouldAnimate ? { duration, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
