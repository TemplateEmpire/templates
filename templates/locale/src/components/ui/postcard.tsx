/* Postcard — travel-magazine framing primitive used across the marketing
 * surface. Renders content inside a photo-card frame with optional rotation,
 * gradient back-plate, perforated edge, and stamp overlay. Used by Hero
 * collage, Features grid, HowItWorks journey, Testimonials wall, and the
 * dashboard overview thumbnail rail. Pure presentational — no motion.
 */
"use client";

import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";

type Gradient = "sunset" | "dawn" | "dusk" | "tropics" | "midnight" | "none";
type Variant = "polaroid" | "landscape" | "ticket";

interface PostcardProps {
  children: ReactNode;
  /** Slight tilt for collage feel. Defaults to 0. Recommended range: -4 to 4. */
  rotation?: number;
  /** Frame style:
   *  - polaroid: white inner border on top, thicker on bottom (caption strip)
   *  - landscape: photo-card with thin border, no caption strip
   *  - ticket: boarding-pass style with perforated divider
   */
  variant?: Variant;
  /** Soft warm gradient applied to the back-plate area. */
  gradient?: Gradient;
  /** Optional aspect ratio (CSS aspect-ratio value). */
  aspect?: string;
  className?: string;
  style?: CSSProperties;
  /** When true, removes the rotation transform — useful for accessible focus
   *  states or when the user prefers reduced motion (parent decides). */
  flat?: boolean;
}

const GRADIENT_CLASS: Record<Gradient, string> = {
  sunset: "bg-postcard-sunset",
  dawn: "bg-postcard-dawn",
  dusk: "bg-postcard-dusk",
  tropics: "bg-postcard-tropics",
  midnight: "bg-postcard-midnight",
  none: "",
};

export function Postcard({
  children,
  rotation = 0,
  variant = "landscape",
  gradient = "none",
  aspect,
  className,
  style,
  flat = false,
}: PostcardProps) {
  const transform = flat || rotation === 0 ? undefined : `rotate(${rotation}deg)`;
  const variantClass =
    variant === "polaroid"
      ? "p-3 pb-10"
      : variant === "ticket"
        ? "p-0"
        : "p-2.5";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-white/10 bg-[var(--bg-surface)]",
        "shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45),_0_2px_8px_-2px_rgba(0,0,0,0.3)]",
        "transition-transform duration-300",
        GRADIENT_CLASS[gradient],
        variantClass,
        className,
      )}
      style={{
        transform,
        aspectRatio: aspect,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
