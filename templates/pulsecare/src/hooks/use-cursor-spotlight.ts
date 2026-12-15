"use client";

import { useRef, useCallback, useState, type RefObject } from "react";

interface SpotlightReturn {
  ref: RefObject<HTMLElement | null>;
  /** Current mouse position relative to element (0-100%) */
  position: { x: number; y: number };
  /** Whether cursor is inside the element */
  active: boolean;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseLeave: () => void;
  /** Ready-to-use CSS background for a radial glow overlay */
  spotlightStyle: React.CSSProperties;
}

/**
 * Cursor spotlight — radial gradient follows the mouse over an element.
 * Apply `spotlightStyle` to an overlay `<div>` inside the card.
 */
export function useCursorSpotlight(
  color = "var(--glow-hover-inset)",
  radius = 250,
): SpotlightReturn {
  const ref = useRef<HTMLElement | null>(null);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [active, setActive] = useState(false);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPosition({ x, y });
      setActive(true);
    },
    [],
  );

  const handleMouseLeave = useCallback(() => {
    setActive(false);
  }, []);

  const spotlightStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    borderRadius: "inherit",
    pointerEvents: "none",
    opacity: active ? 1 : 0,
    transition: "opacity 0.3s ease",
    backgroundImage: `radial-gradient(${radius}px circle at ${position.x}% ${position.y}%, ${color}, transparent 70%)`,
  };

  return { ref, position, active, handleMouseMove, handleMouseLeave, spotlightStyle };
}
