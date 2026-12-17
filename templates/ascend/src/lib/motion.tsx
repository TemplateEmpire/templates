"use client";

/**
 * Motion Utilities
 *
 * Hydration-safe pass-through wrappers around Motion (motion/react) primitives.
 * Every wrapper renders the corresponding `motion.*` element unconditionally —
 * never a plain `div`/`section`/`span` — to keep the SSR markup identical to the
 * first client render and prevent React #418 (hydration mismatch).
 *
 * Reduced-motion handling: these wrappers DO NOT branch on
 * `useReducedMotion()` themselves. Reduced-motion suppression is the
 * responsibility of one of three layers, in order of preference:
 *
 * 1. CSS — `@media (prefers-reduced-motion: reduce)` rules in `globals.css` zero
 *    out `animation-duration`, `transition-duration`, `animation-delay`, and
 *    `transition-delay` family-wide. This is the primary kill-switch for the
 *    CSS-keyframe marketing surface.
 * 2. `<MotionConfig reducedMotion="user">` mounted on routes/layouts that need
 *    Framer-driven motion. When present, the motion library transparently
 *    shortens animations to instant for reduced-motion users.
 * 3. Per-call gating via `useMotionSafe()` — for manual animation logic (GSAP
 *    timelines, animation frames, mousemove handlers) that the CSS /
 *    MotionConfig layers cannot reach. Use this to short-circuit ANIMATION
 *    VALUES, never to swap element type. A small number of ambient effects (e.g.
 *    `<CursorGlow />`, `<CardHighlighter />`) legitimately early-return `null`
 *    when motion is unsafe — that's a render-once decision derived from the same
 *    media query the SSR pass cannot read, so React treats the first client
 *    render as the source of truth without a hydration mismatch.
 */

import { motion, AnimatePresence, type MotionProps, type AnimatePresenceProps } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { HTMLAttributes, ReactNode } from "react";

// ---------------------------------------------------------------------------
// Hook: useMotionSafe
// Returns false when the user has requested reduced motion.
// Gate manual animation logic (e.g. GSAP, RAF loops) behind this — prefer
// not to swap element type. The handful of ambient effects that early-return
// null based on this hook do so as a render-once decision; see the file
// header for the full reduced-motion layering policy.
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
  animate, initial, exit, variants, transition, whileHover, whileTap, whileInView,
  viewport, children, ...rest
}: MotionDivProps) {
  return (
    <motion.div
      animate={animate} initial={initial} exit={exit} variants={variants}
      transition={transition}
      whileHover={whileHover} whileTap={whileTap} whileInView={whileInView}
      viewport={viewport} {...rest}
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
  animate, initial, exit, variants, transition, whileHover, whileTap, whileInView,
  viewport, children, ...rest
}: MotionSectionProps) {
  return (
    <motion.section
      animate={animate} initial={initial} exit={exit} variants={variants}
      transition={transition}
      whileHover={whileHover} whileTap={whileTap} whileInView={whileInView}
      viewport={viewport} {...rest}
    >
      {children}
    </motion.section>
  );
}

// ---------------------------------------------------------------------------
// MotionSpan — hydration-safe pass-through wrapper around motion.span
// ---------------------------------------------------------------------------

type MotionSpanProps = MotionProps & HTMLAttributes<HTMLSpanElement>;

export function MotionSpan({
  animate, initial, exit, variants, transition, whileHover, whileTap, whileInView,
  viewport, children, ...rest
}: MotionSpanProps) {
  return (
    <motion.span
      animate={animate} initial={initial} exit={exit} variants={variants}
      transition={transition}
      whileHover={whileHover} whileTap={whileTap} whileInView={whileInView}
      viewport={viewport} {...rest}
    >
      {children}
    </motion.span>
  );
}

// ---------------------------------------------------------------------------
// SafeAnimatePresence — pass-through wrapper around AnimatePresence.
// Kept for source-compatibility with existing call sites. Reduced-motion
// behaviour comes from the layers documented in the file header (CSS /
// MotionConfig / per-call useMotionSafe), not from this wrapper — so the
// SSR markup matches the first client render byte-for-byte.
// ---------------------------------------------------------------------------

type SafeAnimatePresenceProps = AnimatePresenceProps & { children: ReactNode };

export function SafeAnimatePresence({ children, ...props }: SafeAnimatePresenceProps) {
  return <AnimatePresence {...props}>{children}</AnimatePresence>;
}

// Re-export Motion (motion/react) primitives for convenience
export { motion, AnimatePresence, useReducedMotion };

// ── Animation Primitives ─────────────────────────────────────────────────────
// Re-exported from (and compatible with) the gold-standard TLU01-03 motion lib.

/** Expo ease for luxury/dramatic motion. */
export const EASE_EXPO = [0.19, 1, 0.22, 1] as const;

/** Default viewport trigger options for scroll-triggered animations. */
export const VIEWPORT = { once: true, amount: 0.15 } as const;
/** Lowercase alias for VIEWPORT. */
export const viewport = VIEWPORT;

/** Fade-up entrance variant. */
export const fadeUp = {
  hidden: {},
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};

/** Fade-in (opacity only) entrance variant. */
export const fadeIn = {
  hidden: {},
  visible: { opacity: 1, transition: { duration: 0.5 } },
};

/** Scale-up entrance variant. */
export const scaleIn = {
  hidden: {},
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
  hidden: {},
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

/** Word clip-from-below reveal variant. */
export const wordReveal = {
  hidden: {},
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
