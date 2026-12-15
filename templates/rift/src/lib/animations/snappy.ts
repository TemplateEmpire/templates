import { DURATION, EASE } from "@/lib/tokens";

export const pop = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATION.base, ease: EASE.spring },
  },
};

export const slideUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE.outQuint },
  },
};

export const slideDown = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE.outQuint },
  },
};

export const tap = {
  scale: 0.97,
  transition: { duration: DURATION.instant },
};

export const hoverLift = {
  y: -4,
  transition: { duration: DURATION.fast, ease: EASE.outQuint },
};

export const hoverGlow = {
  boxShadow: "0 0 30px var(--brand-glow)",
  transition: { duration: DURATION.fast },
};

export const snappyStagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
};
