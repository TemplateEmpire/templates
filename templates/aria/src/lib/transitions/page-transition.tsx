"use client";

import { type ReactNode, useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
} from "motion/react";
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

/**
 * PageTransition wraps a route in an AnimatePresence so navigating
 * between marketing pages produces a soft fade/slide rather than a hard
 * cut. The wrapping <motion.div> is rendered unconditionally: branching
 * the DOM shape on a reduced-motion or viewport-width hook produces a
 * React #418 hydration mismatch on the first paint (SSR has no access
 * to those signals; the client's first render does).
 *
 * Reduced-motion users are respected via motion's built-in behaviour
 * (the library honours `(prefers-reduced-motion: reduce)` internally).
 * On the first paint we pass `initial={false}` so the static SSR markup
 * stays visible without a flash; only subsequent client-side
 * navigations trigger the variant's entry animation.
 */
export function PageTransition({
  children,
  variant = "fade",
  duration = 0.4,
}: PageTransitionProps) {
  const pathname = usePathname();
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

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={hasNavigated ? v.initial : false}
        animate={v.animate}
        exit={v.exit}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
