import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-(--brand-accent)/15 text-(--brand-accent-text) border border-(--brand-accent)/25",
        solid: "bg-(--brand-accent) text-brand-accent-foreground border border-(--brand-accent)",
        secondary: "bg-[var(--bg-surface)]/50 text-foreground border border-[var(--border-primary)]",
        outline: "border border-(--brand-accent)/40 text-(--brand-accent-text)",
        success: "bg-severity-success/15 text-severity-success border border-severity-success/25",
        warning: "bg-severity-warning/15 text-severity-warning border border-severity-warning/25",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

/**
 * Small inline status / category pill. The `variant` selects intent styling
 * (`default` | `solid` | `secondary` | `outline` | `success` | `warning`); all
 * colours come from OKLCH brand and severity tokens. Renders a `<div>`, so it
 * is presentational. Wrap it in a labelled element if it conveys live status
 * to assistive tech.
 */
function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
