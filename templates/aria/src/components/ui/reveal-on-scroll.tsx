'use client';

/**
 * <RevealOnScroll>: adaptive scroll-triggered entrance reveal.
 *
 * Combines the desktop-UX advantage of Motion's `whileInView` (from `motion/react`) with the
 * mobile Lighthouse advantage of CSS-keyframe utilities. The path selection
 * is mount-gated for hydration safety regardless of `useIsMobile()`'s SSR
 * default:
 *
 *   - **SSR + first client paint (always)** → plain element with the existing
 *     CSS `animate-*` utility class. Server HTML and the first client render
 *     agree, so no hydration mismatch can occur even if a kit's
 *     `useIsMobile()` returns false on the server.
 *   - **Post-hydration on desktop (`!useIsMobile()`, motion allowed)** →
 *     `motion.<tag>` element with `initial` + `whileInView` so the user sees
 *     the reveal as they scroll. Below-fold sections are offscreen at
 *     hydration so the CSS → Motion swap is invisible. Do NOT use above the
 *     fold.
 *   - **Mobile (post-hydration), `prefers-reduced-motion`, or the kit's own
 *     motion toggle turned off** → stays on the CSS path.
 *
 * Variant mapping (CSS class ↔ Motion initial/animate ↔ Motion transition):
 *   fade-up   → animate-fade-up   / 0.5s   cubic-bezier(0.22, 1, 0.36, 1)
 *   fade-in   → animate-fade-in   / 0.4s   ease-out
 *   scale-in  → animate-scale-in  / 0.35s  cubic-bezier(0.22, 1, 0.36, 1)
 *
 * Reduced-motion is also handled by the global @media (prefers-reduced-motion:
 * reduce) rule in globals.css zeroing animation-duration/delay on `.animate-*`,
 * so the component-level reduced check is belt-and-braces.
 */

import { motion, type Transition } from 'motion/react';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { useEffect, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';

type Variant = 'fade-up' | 'fade-in' | 'scale-in';

/**
 * Supported wrapper tags. Covers the structural/semantic HTML5 set plus
 * common list elements. Motion exposes `motion[tag]` for any HTML tag
 * so the desktop branch handles any value in this union, and the static
 * fallback uses `ElementType<as>` which is tag-agnostic. Add more if a
 * kit needs them.
 */
type RevealTag =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'header'
  | 'footer'
  | 'main'
  | 'nav'
  | 'ul'
  | 'ol'
  | 'li'
  | 'figure'
  | 'blockquote';

interface RevealOnScrollProps {
  children: ReactNode;
  /** Animation variant. Matches the CSS utility class on the mobile path. */
  variant?: Variant;
  /** Delay in milliseconds; matches the existing `style={{ animationDelay: 'Xms' }}` pattern. `0` is honored (explicit zero override). */
  delayMs?: number;
  /** Element tag (defaults to 'div'). See {@link RevealTag} for the supported set. */
  as?: RevealTag;
  className?: string;
  style?: CSSProperties;
  /** Viewport amount threshold for whileInView. Desktop-only. */
  amount?: number;
  id?: string;
}

const VARIANT_CLASS: Record<Variant, string> = {
  'fade-up': 'animate-fade-up',
  'fade-in': 'animate-fade-in',
  'scale-in': 'animate-scale-in',
};

const VARIANT_INITIAL: Record<Variant, Record<string, number>> = {
  'fade-up': { opacity: 0, y: 16 },
  'fade-in': { opacity: 0 },
  'scale-in': { opacity: 0, scale: 0.9 },
};

const VARIANT_TARGET: Record<Variant, Record<string, number>> = {
  'fade-up': { opacity: 1, y: 0 },
  'fade-in': { opacity: 1 },
  'scale-in': { opacity: 1, scale: 1 },
};

// Per-variant Motion transitions matching the CSS utility timings in
// globals.css so desktop visual cadence equals the mobile fallback.
const VARIANT_TRANSITION: Record<Variant, Transition> = {
  'fade-up':  { duration: 0.5,  ease: [0.22, 1, 0.36, 1] },
  'fade-in':  { duration: 0.4,  ease: 'easeOut' },
  'scale-in': { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
};

export function RevealOnScroll({
  children,
  variant = 'fade-up',
  delayMs,
  as = 'div',
  className,
  style,
  amount = 0.3,
  id,
}: RevealOnScrollProps) {
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  // Motion's own `useReducedMotion` reads the OS media query and nothing else,
  // so it misses the kit's in-app toggle. That toggle works on the CSS path
  // because `html[data-reduce-motion="true"]` zeroes animation durations in
  // globals.css, but a CSS rule cannot suppress the inline styles Motion writes
  // on the `whileInView` branch. Someone who turned motion off in the product
  // therefore still saw every reveal animate.
  //
  // `motionEnabled` folds in the OS query, the persisted toggle and the
  // `--force-reduce-motion` escape hatch, so gating the branch on it closes
  // that gap for every consumer of this component at once.
  //
  // It is added to the existing guard rather than replacing it: `useIsMobile`
  // also excludes coarse-pointer devices above the 768px breakpoint, which the
  // motion hook does not, and those should stay on the CSS path as before.
  const { motionEnabled } = useMotionPreference();

  // Mount-gate: server and the first client render both go down the CSS
  // path, regardless of what `useIsMobile()` returns on the server. Once
  // mounted + desktop + motion allowed, swap into the Motion branch. For
  // below-fold elements the swap is invisible (offscreen at hydration).
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const useMotion = mounted && !isMobile && motionEnabled;

  // delayMs check uses `!== undefined` so an explicit `delayMs={0}` still
  // applies a zero-delay override (useful when consumer-provided `style`
  // already carries a non-zero animationDelay from style composition).
  const hasDelay = delayMs !== undefined && Number.isFinite(delayMs);

  if (!useMotion) {
    const Tag: ElementType = as;
    const cssClass = reduced
      ? className
      : [className, VARIANT_CLASS[variant]].filter(Boolean).join(' ');
    const composedStyle: CSSProperties | undefined =
      hasDelay && !reduced ? { ...style, animationDelay: `${delayMs}ms` } : style;
    return (
      <Tag id={id} className={cssClass} style={composedStyle}>
        {children}
      </Tag>
    );
  }

  // Desktop path: Motion `whileInView` (from `motion/react`) with per-variant timing.
  const baseTransition = VARIANT_TRANSITION[variant];
  const transition: Transition = hasDelay
    ? { ...baseTransition, delay: (delayMs as number) / 1000 }
    : baseTransition;

  // motion exposes one component per HTML tag; pick by union value.
  // Cast widens the per-tag prop type back to the common shape we use.
  const MotionTag = motion[as] as typeof motion.div;

  return (
    <MotionTag
      id={id}
      className={className}
      style={style}
      initial={VARIANT_INITIAL[variant]}
      whileInView={VARIANT_TARGET[variant]}
      viewport={{ once: true, amount }}
      transition={transition}
    >
      {children}
    </MotionTag>
  );
}
