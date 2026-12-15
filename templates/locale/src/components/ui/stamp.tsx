/* Stamp — passport / postmark badge used as decorative overlay on Postcards
 * and as a label affordance on Hero collage / pricing. Two variants: the
 * circular postmark (date + city) and the rectangular boarding-pass stamp
 * (status word). Pure SVG + text, server-renderable, no motion.
 */
"use client";

import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

type Variant = "circle" | "rect";
type Tone = "accent" | "success" | "info" | "neutral";

interface StampProps {
  /** Headline text — keep under ~14 chars. Rendered uppercase. */
  label: string;
  /** Optional second line (e.g. ISO date or city). */
  sub?: string;
  variant?: Variant;
  tone?: Tone;
  /** Tilt — recommended range -8 to 8 degrees. Default -4. */
  rotation?: number;
  className?: string;
  style?: CSSProperties;
}

const TONE_BORDER: Record<Tone, string> = {
  accent: "var(--brand-accent)",
  success: "var(--severity-success)",
  info: "var(--severity-info)",
  neutral: "var(--text-secondary)",
};

export function Stamp({
  label,
  sub,
  variant = "circle",
  tone = "accent",
  rotation = -4,
  className,
  style,
}: StampProps) {
  const colour = TONE_BORDER[tone];

  if (variant === "rect") {
    return (
      <div
        className={cn(
          "inline-flex flex-col items-center justify-center rounded-sm border-2 px-2.5 py-1 font-display uppercase tracking-[0.18em]",
          className,
        )}
        style={{
          borderColor: colour,
          color: colour,
          transform: `rotate(${rotation}deg)`,
          background: `color-mix(in srgb, ${colour} 6%, transparent)`,
          ...style,
        }}
      >
        <span className="text-[11px] font-semibold leading-none">{label}</span>
        {sub && (
          <span className="mt-0.5 text-[8px] font-normal leading-none opacity-80">{sub}</span>
        )}
      </div>
    );
  }

  // Circle variant — passport postmark
  return (
    <div
      className={cn(
        "relative flex h-16 w-16 items-center justify-center rounded-full border-2",
        className,
      )}
      style={{
        borderColor: colour,
        color: colour,
        transform: `rotate(${rotation}deg)`,
        background: `color-mix(in srgb, ${colour} 5%, transparent)`,
        ...style,
      }}
    >
      <div
        className="absolute inset-1 rounded-full border border-dashed"
        style={{ borderColor: `color-mix(in srgb, ${colour} 60%, transparent)` }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <span className="font-display text-[10px] font-semibold uppercase leading-none tracking-[0.16em]">
          {label}
        </span>
        {sub && (
          <span className="mt-0.5 text-[8px] font-normal leading-none opacity-75">{sub}</span>
        )}
      </div>
    </div>
  );
}
