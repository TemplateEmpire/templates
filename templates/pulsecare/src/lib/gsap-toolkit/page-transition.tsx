"use client";

import { useState, useEffect, type ReactNode, useContext, useRef } from "react";
import { AnimatePresence, motion, usePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePathname } from "next/navigation";
import { LayoutRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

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

// Next.js App Router replaces children immediately.
// We capture the old router state to freeze it during exit animations.
export function FrozenRouter({ children }: { children: ReactNode }) {
  const context = useContext(LayoutRouterContext ?? {});
  const frozen = useRef(context);
  const [isPresent] = usePresence();

  if (!LayoutRouterContext) {
    return <>{children}</>;
  }

  // Update context as long as the component is present.
  // When it starts exiting, isPresent becomes false, and we retain the last frozen context.
  // This is the canonical Motion + Next.js App Router page-transition pattern
  // (https://motion.dev/docs/react-page-transitions). Touching `frozen.current`
  // during render is required to capture the most recent context before the
  // exit animation begins; React 19's stricter rules flag it but the pattern
  // is intentional and stable.
  if (isPresent) {
    // eslint-disable-next-line react-hooks/refs -- intentional: see comment above (Motion FrozenRouter pattern)
    frozen.current = context;
  }

  return (
    // eslint-disable-next-line react-hooks/refs -- intentional: render must use the frozen value, not the live context
    <LayoutRouterContext.Provider value={frozen.current}>
      {children}
    </LayoutRouterContext.Provider>
  );
}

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
    // navigations still run the entry animation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasMounted(true);
  }, []);

  const v = VARIANTS[variant];
  // Speed gate only. The `animate` target is constant so the rendered
  // inline-style shape is identical regardless of reduced-motion state,
  // preventing SSR/client computed-style drift.
  const shouldAnimate = !prefersReduced;

  // Group dashboard routes so navigating within dashboard doesn't trigger the root transition
  const transitionKey = pathname?.startsWith("/dashboard") ? "dashboard-app" : pathname;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={transitionKey}
        initial={hasMounted ? v.initial : false}
        animate={v.animate}
        exit={v.exit}
        transition={shouldAnimate ? { duration, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }}
        className="h-full"
      >
        <FrozenRouter>{children}</FrozenRouter>
      </motion.div>
    </AnimatePresence>
  );
}
