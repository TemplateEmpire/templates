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
  hidden: { opacity: 0, y: OFFSET.hero },
  visible: { opacity: 1, y: 0, transition: dramaticTransition },
};

export const dramaticTextReveal: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } },
};

export const dramaticWord: Variants = {
  hidden: { opacity: 0, y: OFFSET.base, rotateX: 25 },
  visible: {
    opacity: 1, y: 0, rotateX: 0,
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

export const dramaticMaskReveal: Variants = {
  hidden: { clipPath: "inset(100% 0 0 0)" },
  visible: { clipPath: "inset(0% 0 0 0)", transition: { duration: DURATION.slow, ease: EASE.outExpo } },
};

export const dramaticZoomIn: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: dramaticSpringTransition },
};

export const dramaticSlideInLeft: Variants = {
  hidden: { opacity: 0, x: -OFFSET.large },
  visible: { opacity: 1, x: 0, transition: dramaticTransition },
};

export const dramaticSlideInRight: Variants = {
  hidden: { opacity: 0, x: OFFSET.large },
  visible: { opacity: 1, x: 0, transition: dramaticTransition },
};

export const dramaticStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER.loose, delayChildren: 0.25 } },
};

export const dramaticGlowPulse = {
  animate: {
    boxShadow: [
      "0 0 20px 0 var(--glow-strong)",
      "0 0 40px 8px var(--glow-intense)",
      "0 0 20px 0 var(--glow-strong)",
    ],
    transition: { duration: 2.5, ease: EASE.inOutCubic, repeat: Infinity, repeatType: "loop" as const },
  },
};

export const dramaticPageEnter: Variants = {
  hidden: { opacity: 0 },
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
