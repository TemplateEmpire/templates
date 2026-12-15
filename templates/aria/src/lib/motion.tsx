"use client";

import {
  motion,
  MotionConfig,
  type MotionProps,
} from "motion/react";
import type { HTMLAttributes } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";

/**
 * Behavioral motion gate. Use this for decisions that DO NOT branch the
 * rendered DOM tree (e.g. whether to autoplay a video, whether to start
 * a GSAP timeline, whether to subscribe a scroll handler). Branching the
 * DOM shape on this value is unsafe. `useMotionPreference()` reads
 * `window.innerWidth` and `localStorage` synchronously, returns `true`
 * on the server, and can return `false` on the client's very first
 * render, which produces a React #418 HTML-element hydration mismatch
 * on every mobile pageload.
 */
export function useMotionSafe(): boolean {
  const { motionEnabled } = useMotionPreference();
  return motionEnabled;
}

type MotionDivProps = MotionProps & HTMLAttributes<HTMLDivElement>;

/**
 * MotionDiv: plain `<motion.div>` pass-through.
 *
 * Previously this branched on `useMotionSafe()` and returned a bare
 * `<div>` when motion was disabled. That produced a React #418
 * hydration mismatch in `errors-in-console` for Lighthouse mobile
 * runs: SSR emitted the motion.div with `style="transform:translateY(20px)"`
 * (from `initial={{ y: 20 }}`) while the client's first render,
 * with `useMotionPreference()` returning `false` at mobile-width
 * viewports, emitted a plain `<div>` with no `style` attribute.
 *
 * The fix is structural: keep the DOM shape and props identical across
 * SSR and client first render. We honour BOTH the OS
 * `prefers-reduced-motion` setting AND the kit's in-app motion toggle by
 * wrapping the `motion.div` in a `<MotionConfig>` whose `reducedMotion`
 * is derived from `useMotionSafe()`:
 *   - motion enabled  → `"user"` (defer to the OS query, animate otherwise)
 *   - motion disabled → `"always"` (Motion snaps transforms to their target)
 *
 * `MotionConfig` only writes React context. It emits no DOM and does not
 * alter the child's SSR-rendered attributes (those come from `initial`,
 * which is independent of the gate). Deriving the value from a
 * client-only preference is therefore hydration-safe: the rendered HTML
 * is identical across SSR and the client's first render, so no React #418
 * mismatch is reintroduced. `initial` here carries no `opacity: 0`, so
 * content stays visible with no FOUC even when motion is disabled.
 */
export function MotionDiv({ children, ...props }: MotionDivProps) {
  const motionSafe = useMotionSafe();
  return (
    <MotionConfig reducedMotion={motionSafe ? "user" : "always"}>
      <motion.div {...props}>{children}</motion.div>
    </MotionConfig>
  );
}
