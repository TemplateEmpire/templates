'use client';

import { useSplitReveal } from '@/hooks/use-split-reveal';

export function HeroHeadline({ children }: { children: string }) {
  const ref = useSplitReveal({ type: 'words', stagger: 0.08, rotateX: 15 });
  return (
    <h1
      ref={ref as React.RefObject<HTMLHeadingElement>}
      className="font-display text-[length:var(--text-step-5)] font-bold leading-[1.1] tracking-tight text-foreground"
    >
      {children}
    </h1>
  );
}
