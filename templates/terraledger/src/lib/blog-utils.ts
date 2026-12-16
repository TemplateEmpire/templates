/** Shared blog utilities — category colour mapping for badges and filters. */

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    Regulation: "bg-[color:var(--scope-1)]/10 text-[color:var(--scope-1)] border-[color:var(--scope-1)]/20",
    Methodology: "bg-[color:var(--scope-2)]/10 text-[color:var(--scope-2)] border-[color:var(--scope-2)]/20",
    Operations: "bg-[color:var(--scope-3)]/10 text-[color:var(--scope-3)] border-[color:var(--scope-3)]/20",
    Education: "bg-primary/10 text-primary border-primary/20",
    Strategy: "bg-secondary text-secondary-foreground border-border",
    "Supply Chain": "bg-primary/10 text-primary border-primary/20",
    Technology: "bg-[color:var(--scope-2)]/10 text-[color:var(--scope-2)] border-[color:var(--scope-2)]/20",
  };
  return colors[category] ?? "bg-muted text-muted-foreground border-border";
}
