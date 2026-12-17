"use client";

import { useRef, useCallback, type RefObject } from "react";
import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface MagneticOptions {
  /** How far the element pulls toward cursor (0-1). Default 0.35 */
  strength?: number;
  /** Spring damping. Higher = less bounce. Default 15 */
  damping?: number;
  /** Spring stiffness. Default 150 */
  stiffness?: number;
  /** Spring mass. Default 1 */
  mass?: number;
}

interface MagneticReturn<T extends HTMLElement> {
  ref: RefObject<T | null>;
  x: MotionValue<number>;
  y: MotionValue<number>;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseLeave: () => void;
}

/**
 * Magnetic pull effect — element subtly follows cursor when hovering.
 * Attach `ref` to the container, bind `handleMouseMove`/`handleMouseLeave`,
 * and pass `x`/`y` as `style={{ x, y }}` on a `motion.div`.
 */
export function useMagnetic<T extends HTMLElement = HTMLDivElement>(options: MagneticOptions = {}): MagneticReturn<T> {
  const { strength = 0.35, damping = 15, stiffness = 150, mass = 1 } = options;
  const prefersReduced = useReducedMotion();

  const ref = useRef<T | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { damping, stiffness, mass });
  const y = useSpring(rawY, { damping, stiffness, mass });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!ref.current || prefersReduced) return;
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      rawX.set((e.clientX - centerX) * strength);
      rawY.set((e.clientY - centerY) * strength);
    },
    [rawX, rawY, strength, prefersReduced],
  );

  const handleMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return { ref, x, y, handleMouseMove, handleMouseLeave };
}
