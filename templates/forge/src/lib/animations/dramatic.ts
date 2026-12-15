/**
 * Dramatic Animation Preset
 *
 * Bold, theatrical reveals for impactful moments.
 * Use for: hero headlines, full-page transitions, CTA banners, featured sections.
 * Characteristics: 0.8–1.2s duration, large transforms, spring bounce.
 */

import type { Variants, Transition } from "motion/react";
import { EASE, DURATION, OFFSET, STAGGER } from "@/lib/tokens";

export const dramaticTransition: Transition = {
  duration: DURATION.slow,
  ease: EASE.outExpo,
};

export const dramaticSpringTransition: Transition = {
  type: "spring",
  stiffness: 120,
  damping: 20,
  mass: 1.2,
};

// Hero element entrance — large y offset, full duration
export const dramaticHeroReveal: Variants = {
  hidden: { opacity: 0, y: OFFSET.large },
  visible: {
    opacity: 1,
    y: 0,
    transition: dramaticTransition,
  },
};

// Word-by-word text reveal stagger wrapper (container — no transforms)
export const dramaticTextReveal: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.2,
    },
  },
};

// Individual word in text reveal
export const dramaticWord: Variants = {
  hidden: { opacity: 0, y: 24, rotateX: -15 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

// Clip-path mask reveal — slides up
export const dramaticMaskReveal: Variants = {
  hidden: { clipPath: "inset(100% 0 0 0)" },
  visible: {
    clipPath: "inset(0% 0 0 0)",
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

// Scale reveal — image or card zooms in
export const dramaticZoomIn: Variants = {
  hidden: { opacity: 0, scale: 0.82 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: dramaticSpringTransition,
  },
};

// Glide in from far left — for feature panels
export const dramaticSlideInLeft: Variants = {
  hidden: { opacity: 0, x: -OFFSET.large },
  visible: {
    opacity: 1,
    x: 0,
    transition: dramaticTransition,
  },
};

// Glide in from far right
export const dramaticSlideInRight: Variants = {
  hidden: { opacity: 0, x: OFFSET.large },
  visible: {
    opacity: 1,
    x: 0,
    transition: dramaticTransition,
  },
};

// Stagger container — wide children gap
export const dramaticStagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.loose,
      delayChildren: 0.25,
    },
  },
};

// Page enter transition
export const dramaticPageEnter: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.base, ease: EASE.outCubic },
  },
  exit: {
    opacity: 0,
    y: -OFFSET.base,
    transition: { duration: DURATION.fast, ease: EASE.inOutCubic },
  },
};

export const dramatic = {
  heroReveal: dramaticHeroReveal,
  textReveal: dramaticTextReveal,
  word: dramaticWord,
  maskReveal: dramaticMaskReveal,
  zoomIn: dramaticZoomIn,
  slideInLeft: dramaticSlideInLeft,
  slideInRight: dramaticSlideInRight,
  stagger: dramaticStagger,
  pageEnter: dramaticPageEnter,
  transition: dramaticTransition,
  springTransition: dramaticSpringTransition,
} as const;
