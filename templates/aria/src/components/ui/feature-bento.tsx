import { cn } from "@/lib/utils";

export interface FeatureBentoItem {
  label: string;
  title: string;
  description: string;
}

/* Six-column layout that repeats every eight cards: wide and narrow cards
   alternate so no two neighbouring rows share a seam. */
const SPANS = [
  "lg:col-span-4",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
] as const;

/** Feature cards in a mixed-width grid. The first card leads. */
export function FeatureBento({ items }: { items: readonly FeatureBentoItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {items.map((item, index) => {
        const lead = index % SPANS.length === 0;
        return (
          <li
            key={item.title}
            className={cn(
              "flex flex-col justify-between gap-8 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6 transition-colors duration-300 hover:border-[var(--brand-accent)]",
              SPANS[index % SPANS.length],
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">{item.label}</p>
            <div>
              <h3 className={cn("font-display tracking-tight", lead ? "text-2xl md:text-3xl" : "text-lg")}>{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
