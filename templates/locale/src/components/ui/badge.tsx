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
        secondary: "bg-white/8 text-foreground border border-white/10",
        outline: "border border-(--brand-accent)/40 text-(--brand-accent-text)",
        success: "bg-[var(--severity-success)]/15 text-[var(--severity-success)] border border-[var(--severity-success)]/25",
        warning: "bg-[var(--severity-warning)]/15 text-[var(--severity-warning)] border border-[var(--severity-warning)]/25",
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

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
