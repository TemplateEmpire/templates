import { DURATION, EASE, OFFSET } from "@/lib/tokens";

export const heroReveal = {
  hidden: { opacity: 0, y: OFFSET.hero },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.dramatic, ease: EASE.outExpo },
  },
};

export const textReveal = {
  hidden: { opacity: 0, y: 40, rotateX: 45 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

export const word = {
  hidden: { opacity: 0, y: 24, rotateX: 30 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: DURATION.smooth, ease: EASE.outExpo },
  },
};

export const maskReveal = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  visible: {
    clipPath: "inset(0 0% 0 0)",
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

export const zoomIn = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 20,
    },
  },
};

export const slideInLeft = {
  hidden: { opacity: 0, x: -OFFSET.large },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

export const slideInRight = {
  hidden: { opacity: 0, x: OFFSET.large },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.slow, ease: EASE.outExpo },
  },
};

export const glowPulse = {
  animate: {
    boxShadow: [
      "0 0 20px var(--brand-glow)",
      "0 0 60px var(--brand-glow)",
      "0 0 20px var(--brand-glow)",
    ],
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
  },
};

export const pageEnter = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.smooth, ease: EASE.outCubic, delay: 0.1 },
  },
};

export const dramaticStagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0 },
  },
};
