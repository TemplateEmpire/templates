import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

export interface FeatureGridItem {
  label: string;
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
}

/* Three rows of two, with the wide card on alternating sides. */
const WIDE = new Set([0, 3, 4]);

/** Feature cards in a mixed-width grid. */
export function FeatureGrid({ items }: { items: readonly FeatureGridItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {items.map(({ label, title, description, icon: Icon }, index) => (
        <li
          key={title}
          className={cn(
            "group flex min-h-52 flex-col justify-between gap-8 rounded-2xl border border-border bg-card p-6 transition-colors duration-300 hover:border-[var(--p-accent-500)]",
            WIDE.has(index % 6) ? "lg:col-span-3" : "lg:col-span-2",
          )}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
            <Icon className="h-5 w-5 text-muted-foreground transition-colors duration-300 group-hover:text-foreground" />
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
