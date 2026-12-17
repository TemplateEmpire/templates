import type { Variants, Transition } from "motion/react";
import { EASE, DURATION, OFFSET, STAGGER } from "@/lib/tokens";

export const snappyTransition: Transition = {
  duration: DURATION.fast,
  ease: EASE.outQuint,
};

export const snappySpringTransition: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 25,
  mass: 0.8,
};

export const snappyPop: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: snappySpringTransition },
  exit: { opacity: 0, scale: 0.92, transition: { duration: DURATION.fast, ease: EASE.inOutCubic } },
};

export const snappySlideUp: Variants = {
  hidden: { opacity: 0, y: OFFSET.base },
  visible: { opacity: 1, y: 0, transition: snappySpringTransition },
  exit: { opacity: 0, y: OFFSET.subtle, transition: snappyTransition },
};

export const snappySlideDown: Variants = {
  hidden: { opacity: 0, y: -OFFSET.base },
  visible: { opacity: 1, y: 0, transition: snappySpringTransition },
  exit: { opacity: 0, y: -OFFSET.subtle, transition: snappyTransition },
};

export const snappyTap = {
  scale: 0.96,
  transition: { duration: DURATION.instant, ease: EASE.outCubic },
};

export const snappyHoverLift = {
  y: -4,
  transition: snappyTransition,
};

export const snappySpin: Variants = {
  hidden: { opacity: 0, rotate: 0 },
  visible: { opacity: 1, rotate: 360, transition: { duration: DURATION.base, ease: EASE.outCubic } },
};

export const snappyStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER.tight } },
};

export const snappy = {
  pop: snappyPop,
  slideUp: snappySlideUp,
  slideDown: snappySlideDown,
  tap: snappyTap,
  hoverLift: snappyHoverLift,
  spin: snappySpin,
  stagger: snappyStagger,
  transition: snappyTransition,
  springTransition: snappySpringTransition,
} as const;
