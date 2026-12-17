"use client";

import { motion, AnimatePresence, type MotionProps, type AnimatePresenceProps } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { HTMLAttributes, ReactNode } from "react";

export function useMotionSafe(): boolean {
  const shouldReduce = useReducedMotion();
  return !shouldReduce;
}

type MotionDivProps = MotionProps & HTMLAttributes<HTMLDivElement>;

export function MotionDiv({
  animate, initial, exit, variants, whileHover, whileTap, whileInView,
  viewport, children, ...rest
}: MotionDivProps) {
  const ok = useMotionSafe();
  if (!ok) return <div {...rest}>{children}</div>;
  return (
    <motion.div
      animate={animate} initial={initial} exit={exit} variants={variants}
      whileHover={whileHover} whileTap={whileTap} whileInView={whileInView}
      viewport={viewport} {...rest}
    >
      {children}
    </motion.div>
  );
}

type MotionSectionProps = MotionProps & HTMLAttributes<HTMLElement>;

export function MotionSection({
  animate, initial, exit, variants, whileHover, whileTap, whileInView,
  viewport, children, ...rest
}: MotionSectionProps) {
  const ok = useMotionSafe();
  if (!ok) return <section {...rest}>{children}</section>;
  return (
    <motion.section
      animate={animate} initial={initial} exit={exit} variants={variants}
      whileHover={whileHover} whileTap={whileTap} whileInView={whileInView}
      viewport={viewport} {...rest}
    >
      {children}
    </motion.section>
  );
}

type MotionSpanProps = MotionProps & HTMLAttributes<HTMLSpanElement>;

export function MotionSpan({
  animate, initial, exit, variants, whileHover, whileTap, whileInView,
  viewport, children, ...rest
}: MotionSpanProps) {
  const ok = useMotionSafe();
  if (!ok) return <span {...rest}>{children}</span>;
  return (
    <motion.span
      animate={animate} initial={initial} exit={exit} variants={variants}
      whileHover={whileHover} whileTap={whileTap} whileInView={whileInView}
      viewport={viewport} {...rest}
    >
      {children}
    </motion.span>
  );
}

type SafeAnimatePresenceProps = AnimatePresenceProps & { children: ReactNode };

export function SafeAnimatePresence({ children, ...props }: SafeAnimatePresenceProps) {
  const ok = useMotionSafe();
  if (!ok) return <>{children}</>;
  return <AnimatePresence {...props}>{children}</AnimatePresence>;
}
// ── Animation Primitives ─────────────────────────────────────────────────────
// Re-exported from (and compatible with) the gold-standard the full-stack templates motion lib.

/** Expo ease for luxury/dramatic motion. */
export const EASE_EXPO = [0.19, 1, 0.22, 1] as const;

/** Default viewport trigger options for scroll-triggered animations. */
export const VIEWPORT = { once: true, amount: 0.15 } as const;
/** Lowercase alias for VIEWPORT. */
export const viewport = VIEWPORT;

/** Fade-up entrance variant. */
export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};

/** Fade-in (opacity only) entrance variant. */
export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
};

/** Scale-up entrance variant. */
export const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};

/** No-animation variants — reduced-motion fallback. */
export const staticVariants = {
  hidden: {},
  visible: {},
  rest: {},
  hover: {},
};

/** Counter reveal variant. */
export const counterVariant = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

/** Word clip-from-below reveal variant. */
export const wordReveal = {
  hidden: { y: "100%", opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

/** Card hover scale variant. */
export const cardHover = {
  rest: { scale: 1 },
  hover: { scale: 1.015, transition: { duration: 0.2, ease: "easeOut" } },
};

/** Stagger container variant factory. Returns a Motion variant object. */
export function stagger(staggerChildren = 0.08, delayChildren = 0) {
  return {
    hidden: {},
    visible: { transition: { staggerChildren, delayChildren } },
  };
}

/** Stagger container as a constant object (default 80ms between children). */
export const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0 } },
};