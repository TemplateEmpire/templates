"use client";

/**
 * Motion Utilities
 *
 * Hydration-safe pass-through wrappers around Motion (motion/react) primitives.
 * Every wrapper renders the corresponding `motion.*` element unconditionally
 * — never a plain `div`/`section`/`span` — to keep the SSR markup identical
 * to the first client render and prevent React #418 (hydration mismatch).
 *
 * Reduced-motion handling: these wrappers DO NOT branch on
 * `useReducedMotion()` themselves. Reduced-motion suppression is the
 * responsibility of one of three layers, in order of preference:
 *
 *   1. CSS — `@media (prefers-reduced-motion: reduce)` rules in
 *      `globals.css` zero out `animation-duration`, `transition-duration`,
 *      `animation-delay`, and `transition-delay` family-wide.
 *   2. `<MotionConfig reducedMotion="user">` mounted on routes/layouts
 *      that need Framer-driven motion (typically the dashboard layout via
 *      `MotionScope`). When present, the motion library transparently
 *      shortens animations to instant for reduced-motion users.
 *   3. Per-call gating via `useMotionSafe()` — for manual animation logic
 *      (GSAP timelines, animation frames) that the CSS / MotionConfig
 *      layers cannot reach. Use this to short-circuit ANIMATION VALUES,
 *      never to swap element type.
 */

import { motion, AnimatePresence, type MotionProps, type AnimatePresenceProps } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { HTMLAttributes, ReactNode } from "react";

// ---------------------------------------------------------------------------
// Hook: useMotionSafe
// Returns false when the user has requested reduced motion.
// Gate manual animation logic (e.g. GSAP) behind this — NOT element type.
// ---------------------------------------------------------------------------

export function useMotionSafe(): boolean {
  const shouldReduce = useReducedMotion();
  return !shouldReduce;
}

// ---------------------------------------------------------------------------
// MotionDiv — hydration-safe pass-through wrapper around motion.div
// ---------------------------------------------------------------------------

type MotionDivProps = MotionProps & HTMLAttributes<HTMLDivElement>;

export function MotionDiv({
  animate,
  initial,
  exit,
  variants,
  transition,
  whileHover,
  whileTap,
  whileInView,
  viewport,
  children,
  ...rest
}: MotionDivProps) {
  return (
    <motion.div
      animate={animate}
      initial={initial}
      exit={exit}
      variants={variants}
      transition={transition}
      whileHover={whileHover}
      whileTap={whileTap}
      whileInView={whileInView}
      viewport={viewport}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// MotionSection — hydration-safe pass-through wrapper around motion.section
// ---------------------------------------------------------------------------

type MotionSectionProps = MotionProps & HTMLAttributes<HTMLElement>;

export function MotionSection({
  animate,
  initial,
  exit,
  variants,
  transition,
  whileHover,
  whileTap,
  whileInView,
  viewport,
  children,
  ...rest
}: MotionSectionProps) {
  return (
    <motion.section
      animate={animate}
      initial={initial}
      exit={exit}
      variants={variants}
      transition={transition}
      whileHover={whileHover}
      whileTap={whileTap}
      whileInView={whileInView}
      viewport={viewport}
      {...rest}
    >
      {children}
    </motion.section>
  );
}

// ---------------------------------------------------------------------------
// MotionSpan — hydration-safe pass-through wrapper around motion.span
// ---------------------------------------------------------------------------

type MotionSpanProps = MotionProps & HTMLAttributes<HTMLSpanElement>;

export function MotionSpan({ animate, initial, exit, variants, transition, children, ...rest }: MotionSpanProps) {
  return (
    <motion.span animate={animate} initial={initial} exit={exit} variants={variants} transition={transition} {...rest}>
      {children}
    </motion.span>
  );
}

type MotionPProps = MotionProps & HTMLAttributes<HTMLParagraphElement>;

export function MotionP({ animate, initial, exit, variants, transition, children, ...rest }: MotionPProps) {
  return (
    <motion.p animate={animate} initial={initial} exit={exit} variants={variants} transition={transition} {...rest}>
      {children}
    </motion.p>
  );
}

type MotionH1Props = MotionProps & HTMLAttributes<HTMLHeadingElement>;

export function MotionH1({ animate, initial, exit, variants, transition, children, ...rest }: MotionH1Props) {
  return (
    <motion.h1 animate={animate} initial={initial} exit={exit} variants={variants} transition={transition} {...rest}>
      {children}
    </motion.h1>
  );
}

// ---------------------------------------------------------------------------
// SafeAnimatePresence — pass-through wrapper around AnimatePresence
// Kept for source-compatibility with existing call sites. Reduced-motion
// behaviour comes from the layers documented in the file header (CSS /
// MotionConfig / per-call useMotionSafe), not from this wrapper.
// ---------------------------------------------------------------------------

interface SafeAnimatePresenceProps extends AnimatePresenceProps {
  children: ReactNode;
}

export function SafeAnimatePresence({ children, ...props }: SafeAnimatePresenceProps) {
  return <AnimatePresence {...props}>{children}</AnimatePresence>;
}

// Re-export Motion (motion/react) primitives for convenience
export { motion, AnimatePresence, useReducedMotion };
