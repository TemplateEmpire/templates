import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BentoGridItemProps {
  title: ReactNode;
  description: ReactNode;
  /** Small illustration shown above the text. */
  header?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/** Three-column grid for feature tiles. Give an item `md:col-span-2` to widen it. */
export function BentoGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <ul className={cn("mx-auto grid max-w-7xl gap-5 md:grid-cols-3", className)}>{children}</ul>;
}

/** Feature tile: illustration on top, then the icon beside its title and text. */
export function BentoGridItem({ title, description, header, icon, className }: BentoGridItemProps) {
  return (
    <li
      className={cn(
        "flex flex-col gap-5 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 transition-colors duration-200 hover:border-[var(--brand-accent)]",
        className,
      )}
    >
      {header && <div className="min-h-0 flex-1">{header}</div>}
      <div className="flex items-start gap-3">
        {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>
        </div>
      </div>
    </li>
  );
}
