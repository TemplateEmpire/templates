import type { Variants, Transition } from "motion/react";
import { EASE, DURATION, OFFSET, STAGGER } from "@/lib/tokens";

export const dramaticTransition: Transition = {
  duration: DURATION.dramatic,
  ease: EASE.outExpo,
};

export const dramaticSpringTransition: Transition = {
  type: "spring",
  stiffness: 120,
  damping: 20,
  mass: 1.2,
};

export const dramaticHeroReveal: Variants = {
  hidden: {},
  visible: { opacity: 1, y: 0, transition: dramaticTransition },
};

export const dramaticTextReveal: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } },
};

export const dramaticWord: Variants = {
  hidden: {},
  visible: {
    opacity: 1, y: 0, rotateX: 0,
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

export const dramaticMaskReveal: Variants = {
  hidden: {},
  visible: { clipPath: "inset(0% 0 0 0)", transition: { duration: DURATION.slow, ease: EASE.outExpo } },
};

export const dramaticZoomIn: Variants = {
  hidden: {},
  visible: { opacity: 1, scale: 1, transition: dramaticSpringTransition },
};

export const dramaticSlideInLeft: Variants = {
  hidden: {},
  visible: { opacity: 1, x: 0, transition: dramaticTransition },
};

export const dramaticSlideInRight: Variants = {
  hidden: {},
  visible: { opacity: 1, x: 0, transition: dramaticTransition },
};

export const dramaticStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER.loose, delayChildren: 0.25 } },
};

export const dramaticGlowPulse = {
  animate: {
    boxShadow: [
      "0 0 20px 0 var(--glow-primary-soft)",
      "0 0 40px 8px var(--glow-primary-strong)",
      "0 0 20px 0 var(--glow-primary-soft)",
    ],
    transition: { duration: 2.5, ease: EASE.inOutCubic, repeat: Infinity, repeatType: "loop" as const },
  },
};

export const dramaticPageEnter: Variants = {
  hidden: {},
  visible: { opacity: 1, transition: { duration: DURATION.base, ease: EASE.outCubic } },
  exit: { opacity: 0, y: -OFFSET.base, transition: { duration: DURATION.fast, ease: EASE.inOutCubic } },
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
  glowPulse: dramaticGlowPulse,
  pageEnter: dramaticPageEnter,
  transition: dramaticTransition,
  springTransition: dramaticSpringTransition,
} as const;
