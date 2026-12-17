"use client";

import { useRef, useCallback, type RefObject } from "react";
import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface TiltOptions {
  /** Max rotation in degrees. Default 12 */
  maxTilt?: number;
  /** Perspective in px. Default 800 */
  perspective?: number;
  /** Spring damping. Default 20 */
  damping?: number;
  /** Spring stiffness. Default 200 */
  stiffness?: number;
}

interface TiltReturn {
  ref: RefObject<HTMLElement | null>;
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseLeave: () => void;
  style: {
    perspective: string;
    rotateX: MotionValue<number>;
    rotateY: MotionValue<number>;
  };
}

/**
 * 3D card tilt toward cursor position.
 * Returns spring-animated rotateX/rotateY values + a ready-to-spread `style` object.
 */
export function useTilt(options: TiltOptions = {}): TiltReturn {
  const { maxTilt = 12, perspective = 800, damping = 20, stiffness = 200 } = options;
  const prefersReduced = useReducedMotion();

  const ref = useRef<HTMLElement | null>(null);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { damping, stiffness });
  const rotateY = useSpring(rawRotateY, { damping, stiffness });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!ref.current || prefersReduced) return;
      const rect = ref.current.getBoundingClientRect();
      // Normalize to -0.5…0.5
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      // rotateX is inverted (mouse top → positive rotation)
      rawRotateX.set(-ny * maxTilt);
      rawRotateY.set(nx * maxTilt);
    },
    [rawRotateX, rawRotateY, maxTilt, prefersReduced],
  );

  const handleMouseLeave = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  }, [rawRotateX, rawRotateY]);

  return {
    ref,
    rotateX,
    rotateY,
    handleMouseMove,
    handleMouseLeave,
    style: {
      perspective: `${perspective}px`,
      rotateX,
      rotateY,
    },
  };
}
