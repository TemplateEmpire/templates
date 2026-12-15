import { DURATION, EASE, OFFSET, STAGGER } from "@/lib/tokens";

export const fadeUp = {
  hidden: { y: OFFSET.subtle },
  visible: {
    y: 0,
    transition: { duration: DURATION.smooth, ease: EASE.outExpo },
  },
};

export const fadeDown = {
  hidden: { y: -OFFSET.subtle },
  visible: {
    y: 0,
    transition: { duration: DURATION.smooth, ease: EASE.outExpo },
  },
};

export const fadeLeft = {
  hidden: { x: -OFFSET.subtle },
  visible: {
    x: 0,
    transition: { duration: DURATION.smooth, ease: EASE.outExpo },
  },
};

export const fadeRight = {
  hidden: { x: OFFSET.subtle },
  visible: {
    x: 0,
    transition: { duration: DURATION.smooth, ease: EASE.outExpo },
  },
};

export const fade = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.smooth, ease: EASE.outCubic },
  },
};

export const scaleUp = {
  hidden: { scale: 0.97 },
  visible: {
    scale: 1,
    transition: { duration: DURATION.smooth, ease: EASE.outExpo },
  },
};

export const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: STAGGER.base, delayChildren: 0.1 },
  },
};

export const staggerFast = {
  hidden: {},
  visible: {
    transition: { staggerChildren: STAGGER.tight, delayChildren: 0.05 },
  },
};

export const staggerLoose = {
  hidden: {},
  visible: {
    transition: { staggerChildren: STAGGER.loose, delayChildren: 0.15 },
  },
};
