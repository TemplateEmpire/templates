/**
 * Smooth Animation Preset
 *
 * Elegant, relaxed motion for premium UI sections.
 * Use for: hero sections, feature cards, page section entrances.
 * Characteristics: 0.5–0.7s duration, ease-out-expo, modest offsets.
 */

import type { Variants, Transition } from "motion/react";
import { EASE, DURATION, STAGGER } from "@/lib/tokens";

export const smoothTransition: Transition = {
  duration: DURATION.smooth,
  ease: EASE.outExpo,
};

// Single element variants
export const smoothFadeUp: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    y: 0,
    transition: smoothTransition,
  },
};

export const smoothFadeDown: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    y: 0,
    transition: smoothTransition,
  },
};

export const smoothFadeLeft: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    x: 0,
    transition: smoothTransition,
  },
};

export const smoothFadeRight: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    x: 0,
    transition: smoothTransition,
  },
};

export const smoothFade: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    transition: { duration: DURATION.smooth, ease: EASE.outCubic },
  },
};

export const smoothScaleUp: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    scale: 1,
    transition: smoothTransition,
  },
};

export const smoothScaleDown: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    scale: 1,
    transition: smoothTransition,
  },
};

// Stagger containers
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
} as const;
