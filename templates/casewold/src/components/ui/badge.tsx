import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-(--brand-accent)/15 text-(--brand-accent-text) border border-(--brand-accent)/25",
        solid: "bg-(--brand-accent) text-(--on-accent) border border-(--brand-accent)",
        secondary: "bg-tint/8 text-foreground border border-tint/10",
        outline: "border border-(--brand-accent)/40 text-(--brand-accent-text)",
        success: "bg-[color-mix(in_srgb,var(--severity-success)_15%,transparent)] text-[var(--severity-success)] border border-[color-mix(in_srgb,var(--severity-success)_25%,transparent)]",
        warning: "bg-[color-mix(in_srgb,var(--severity-warning)_15%,transparent)] text-[var(--severity-warning)] border border-[color-mix(in_srgb,var(--severity-warning)_25%,transparent)]",
        danger: "bg-[color-mix(in_srgb,var(--severity-error)_15%,transparent)] text-[var(--severity-error)] border border-[color-mix(in_srgb,var(--severity-error)_25%,transparent)]",
        info: "bg-[color-mix(in_srgb,var(--severity-info)_15%,transparent)] text-[var(--severity-info)] border border-[color-mix(in_srgb,var(--severity-info)_25%,transparent)]",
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
