import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-default)]",
        blue:
          "bg-[var(--accent-subtle)] text-[var(--accent-text)] border border-[var(--accent)]/20",
        orange:
          "bg-[var(--status-delayed-bg)] text-[var(--status-delayed-text)] border border-[var(--alert-warning)]/20",
        success:
          "bg-[var(--status-delivered-bg)] text-[var(--status-delivered-text)] border border-[var(--status-delivered-text)]/20",
        warning:
          "bg-[var(--status-delayed-bg)] text-[var(--status-delayed-text)] border border-[var(--status-delayed-text)]/20",
        destructive:
          "bg-[var(--status-failed-bg)] text-[var(--status-failed-text)] border border-[var(--status-failed-text)]/20",
        outline:
          "border border-[var(--border-default)] text-[var(--text-secondary)] bg-transparent",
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
