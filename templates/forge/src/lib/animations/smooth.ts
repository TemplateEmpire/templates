/**
 * Smooth Animation Preset
 *
 * Elegant, relaxed motion for premium UI sections.
 * Use for: hero sections, feature cards, page section entrances.
 * Characteristics: 0.5–0.7s duration, ease-out-expo, modest offsets.
 *
 * NOTE: `hidden` states now carry real offsets / opacity so the
 * `initial="hidden" animate="visible"` pattern actually produces a
 * visible transition. Consumers should pair these with
 * `whileInView="visible" viewport={{ once: true, amount: 0.15+ }}` so
 * the element is only animated when it scrolls into view — that keeps
 * the SSR flash at a minimum for below-fold sections. Hero / above-fold
 * sections use `initial="hidden" animate="visible"` and accept a brief
 * opacity-0 first-paint; it is a single ~400ms transition on cold load.
 */

import type { Variants, Transition } from "motion/react";
import { EASE, DURATION, STAGGER } from "@/lib/tokens";

export const smoothTransition: Transition = {
  duration: DURATION.smooth,
  ease: EASE.outExpo,
};

// Single element variants
export const smoothFadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: smoothTransition },
};

export const smoothFadeDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: smoothTransition },
};

export const smoothFadeLeft: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: smoothTransition },
};

export const smoothFadeRight: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: smoothTransition },
};

export const smoothFade: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.smooth, ease: EASE.outCubic },
  },
};

export const smoothScaleUp: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: smoothTransition },
};

export const smoothScaleDown: Variants = {
  hidden: { opacity: 0, scale: 1.04 },
  visible: { opacity: 1, scale: 1, transition: smoothTransition },
};

// Hero-safe variants — used above the fold; smaller offset to limit first-paint flash.
export const heroSlideUp: Variants = {
  hidden: { y: 16 },
  visible: { y: 0, transition: smoothTransition },
};

export const heroSlideDown: Variants = {
  hidden: { y: -16 },
  visible: { y: 0, transition: smoothTransition },
};

// Stagger containers — no transform offsets, just gate the stagger timing.
export const smoothStagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.base,
      delayChildren: 0.1,
    },
  },
};

export const smoothStaggerFast: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.tight,
      delayChildren: 0.05,
    },
  },
};

export const smoothStaggerLoose: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.loose,
      delayChildren: 0.15,
    },
  },
};

// Combined preset object for convenience
export const smooth = {
  fadeUp: smoothFadeUp,
  fadeDown: smoothFadeDown,
  fadeLeft: smoothFadeLeft,
  fadeRight: smoothFadeRight,
  fade: smoothFade,
  scaleUp: smoothScaleUp,
  scaleDown: smoothScaleDown,
  stagger: smoothStagger,
  staggerFast: smoothStaggerFast,
  staggerLoose: smoothStaggerLoose,
  transition: smoothTransition,
  heroSlideUp: heroSlideUp,
  heroSlideDown: heroSlideDown,
} as const;
