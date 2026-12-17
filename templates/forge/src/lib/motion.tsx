"use client";

/**
 * Motion Utilities
 *
 * Wrappers around Motion (motion/react) that automatically respect
 * `prefers-reduced-motion`. All animated components in UI templates
 * should prefer these wrappers over raw `motion.*` where practical.
 *
 * NOTE: Always render motion.* elements (not plain divs) to avoid React
 * hydration mismatches when useReducedMotion() differs between SSR and
 * client. The <MotionConfig reducedMotion="user"> in Providers handles
 * skipping animations transparently without changing element type.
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
// MotionDiv — motion.div with reduced-motion guard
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
// MotionSection — motion.section with reduced-motion guard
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
// MotionSpan — for inline text animations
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
// SafeAnimatePresence — AnimatePresence that skips exit animations
// when reduced motion is preferred
// ---------------------------------------------------------------------------

interface SafeAnimatePresenceProps extends AnimatePresenceProps {
  children: ReactNode;
  mode?: "sync" | "wait" | "popLayout";
}

export function SafeAnimatePresence({ children, ...props }: SafeAnimatePresenceProps) {
  const shouldAnimate = useMotionSafe();

  return (
    <AnimatePresence {...props} mode={shouldAnimate ? props.mode : "wait"}>
      {children}
    </AnimatePresence>
  );
}

// Re-export Motion (motion/react) primitives for convenience
export { motion, AnimatePresence, useReducedMotion };
