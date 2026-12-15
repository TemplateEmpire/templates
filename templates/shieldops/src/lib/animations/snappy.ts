/**
 * Snappy Animation Preset
 *
 * Quick, perky interactions for UI feedback elements.
 * Use for: buttons, badges, tooltips, menus, small components, hover states.
 * Characteristics: 0.15–0.25s duration, overshoot spring, tight offsets.
 */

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

// Pop in — like a tooltip or menu appearing
export const snappyPop: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    scale: 1,
    transition: snappySpringTransition,
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    transition: { duration: DURATION.fast, ease: EASE.inOutCubic },
  },
};

// Slide up small — for dropdown menus, tooltips
export const snappySlideUp: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    y: 0,
    transition: snappySpringTransition,
  },
  exit: {
    opacity: 0,
    y: OFFSET.subtle,
    transition: snappyTransition,
  },
};

// Slide down — for nav menus
export const snappySlideDown: Variants = {
  hidden: {},
  visible: {
    opacity: 1,
    y: 0,
    transition: snappySpringTransition,
  },
  exit: {
    opacity: 0,
    y: -OFFSET.subtle,
    transition: snappyTransition,
  },
};

// Button press feedback
export const snappyTap = {
  scale: 0.96,
  transition: { duration: DURATION.instant, ease: EASE.outCubic },
};

// Card hover lift
export const snappyHoverLift = {
  y: -4,
  transition: snappyTransition,
};

// Icon spin
export const snappySpin: Variants = {
  hidden: { rotate: 0 },
  visible: {
    rotate: 360,
    transition: { duration: DURATION.base, ease: EASE.outCubic },
  },
};

// Stagger container — tighter, faster than smooth
export const snappyStagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.tight,
    },
  },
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
