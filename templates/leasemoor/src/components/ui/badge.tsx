import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--brand-accent-subtle)] text-[var(--brand-accent-text)] border border-[var(--brand-accent-subtle)]",
        secondary:
          "bg-[var(--chart-2-subtle)] text-[var(--chart-2-text)] border border-[var(--chart-2-subtle)]",
        outline:
          "border border-[var(--scrim-white-12)] text-[var(--text-secondary)] bg-transparent",
        success:
          "status-active border border-[var(--glow-success-soft)] text-xs font-medium",
        warning:
          "status-pending border border-[var(--glow-warning)] text-xs font-medium",
        info:
          "status-sold border border-[var(--glow-info-soft)] text-xs font-medium",
        muted:
          "status-off-market border border-[var(--glow-muted-info)] text-xs font-medium",
        destructive:
          "bg-[var(--glow-danger-faint)] text-[var(--status-danger-text)] border border-[var(--glow-danger)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
