/**
 * TLU04 Design Tokens — ClimaTech / ESG Platform
 *
 * CSS variables live in globals.css.
 * Use these in Motion, GSAP, and inline style props.
 */

export const EASE = {
  outExpo: [0.22, 1, 0.36, 1] as const,
  outQuint: [0.16, 1, 0.3, 1] as const,
  outCubic: [0.33, 1, 0.68, 1] as const,
  inOutCubic: [0.65, 0, 0.35, 1] as const,
  spring: [0.34, 1.56, 0.64, 1] as const,
} as const;

// Keep in sync with --duration-* CSS custom properties in globals.css SECTION F.
// `normal` mirrors the CSS alias; `smooth` and `dramatic` are JS-only for
// complex motion choreography that doesn't have a 1:1 CSS counterpart.
export const DURATION = {
  instant:  0.1,
  fast:     0.2,
  base:     0.4,
  normal:   0.4,
  smooth:   0.6,
  slow:     0.7,
  dramatic: 1.1,
} as const;

export const STAGGER = {
  tight: 0.04,
  base: 0.08,
  loose: 0.12,
} as const;

export const OFFSET = {
  subtle: 12,
  base: 24,
  medium: 40,
  large: 64,
  hero: 80,
} as const;

export const Z = {
  base: 0,
  elevate: 10,
  dropdown: 100,
  overlay: 200,
  modal: 300,
  toast: 400,
  header: 50,
} as const;

export const GLOBE = {
  scopeFallbackLight: "#3a7f42",
  scopeFallbackDark: "#5fb56a",
  star: "#ffffff",
} as const;
