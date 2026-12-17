export const DURATION = {
  instant: 0.1,
  fast: 0.2,
  base: 0.35,
  smooth: 0.6,
} as const;

export const EASE = {
  outExpo: [0.22, 1, 0.36, 1] as const,
  outQuart: [0.25, 1, 0.5, 1] as const,
  spring: [0.34, 1.56, 0.64, 1] as const,
};

export const STAGGER = {
  tight: 0.03,
  base: 0.06,
  relaxed: 0.1,
} as const;

export type Duration = keyof typeof DURATION;
export type Ease = keyof typeof EASE;
