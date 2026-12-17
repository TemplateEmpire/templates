"use client";

import type { ReactNode, RefObject } from "react";
import {
  useSplitReveal,
  type SplitRevealOptions,
} from "@/lib/gsap-toolkit/use-split-reveal";

interface SplitHeadingProps extends SplitRevealOptions {
  as?: "h1" | "h2" | "h3";
  className?: string;
  children: ReactNode;
}

export function SplitHeading({
  as: Tag = "h1",
  className,
  children,
  ...options
}: SplitHeadingProps) {
  const ref = useSplitReveal(options) as RefObject<HTMLHeadingElement | null>;

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
