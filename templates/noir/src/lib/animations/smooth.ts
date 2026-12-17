import type { Variants, Transition } from "motion/react";
import { EASE, DURATION, OFFSET, STAGGER } from "@/lib/tokens";

export const smoothTransition: Transition = {
  duration: DURATION.smooth,
  ease: EASE.outExpo,
};

export const smoothFadeUp: Variants = {
  hidden: { opacity: 0, y: OFFSET.base },
  visible: { opacity: 1, y: 0, transition: smoothTransition },
};

export const smoothFadeDown: Variants = {
  hidden: { opacity: 0, y: -OFFSET.base },
  visible: { opacity: 1, y: 0, transition: smoothTransition },
};

export const smoothFadeLeft: Variants = {
  hidden: { opacity: 0, x: -OFFSET.medium },
  visible: { opacity: 1, x: 0, transition: smoothTransition },
};

export const smoothFadeRight: Variants = {
  hidden: { opacity: 0, x: OFFSET.medium },
  visible: { opacity: 1, x: 0, transition: smoothTransition },
};

export const smoothFade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.smooth, ease: EASE.outCubic } },
};

export const smoothScaleUp: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: smoothTransition },
};

export const heroSlideUp: Variants = {
  hidden: { y: OFFSET.hero },
  visible: { y: 0, transition: smoothTransition },
};

export const smoothStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER.base, delayChildren: 0.1 } },
};

export const smoothStaggerFast: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER.tight, delayChildren: 0.05 } },
};

export const smoothStaggerLoose: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER.loose, delayChildren: 0.15 } },
};

export const smooth = {
  fadeUp: smoothFadeUp,
  fadeDown: smoothFadeDown,
  fadeLeft: smoothFadeLeft,
  fadeRight: smoothFadeRight,
  fade: smoothFade,
  scaleUp: smoothScaleUp,
  stagger: smoothStagger,
  staggerFast: smoothStaggerFast,
  staggerLoose: smoothStaggerLoose,
  transition: smoothTransition,
  heroSlideUp,
} as const;
