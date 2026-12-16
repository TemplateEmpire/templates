import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface NameRibbonProps {
  names: readonly string[];
  /** Seconds for one full pass. */
  duration?: number;
  /** Run left to right. */
  reverse?: boolean;
  className?: string;
}

const STYLES = `
.name-ribbon { display: flex; width: max-content; }
@media (prefers-reduced-motion: no-preference) {
  .name-ribbon { animation: name-ribbon linear infinite; }
}
@keyframes name-ribbon { to { transform: translateX(-50%); } }
`;

/**
 * One row of names that scrolls for ever. The list is drawn twice and the row
 * moves by exactly half its width, so the loop has no visible join.
 */
export function NameRibbon({ names, duration = 48, reverse = false, className }: NameRibbonProps) {
  const style: CSSProperties = { animationDuration: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" };
  // Repeat short lists so that one half is always wider than the screen.
  const half = Array.from({ length: Math.max(1, Math.ceil(24 / names.length)) }, () => names).flat();

  return (
    <>
      <style href="name-ribbon" precedence="default">{STYLES}</style>
      <div className="name-ribbon" style={style}>
        {[...half, ...half].map((name, index) => (
          <span key={`${name}-${index}`} className={cn("mx-6 whitespace-nowrap", className)}>{name}</span>
        ))}
      </div>
    </>
  );
}
