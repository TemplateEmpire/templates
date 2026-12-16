import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 font-medium transition-colors",
  {
    variants: {
      variant: {
        default: [
          "bg-[var(--bg-surface)] text-[var(--text-secondary)]",
          "border border-[var(--border-subtle)]",
        ].join(" "),
        lime: [
          "bg-[var(--accent-subtle)] text-[var(--accent-text)]",
          "border border-[var(--accent-border)]",
        ].join(" "),
        category: [
          "bg-[var(--bg-elevated)] text-[var(--text-secondary)]",
          "border border-[var(--border-default)]",
          "uppercase tracking-widest",
        ].join(" "),
        outline: [
          "bg-transparent text-[var(--text-tertiary)]",
          "border border-[var(--border-subtle)]",
        ].join(" "),
        accent: [
          "text-[var(--text-primary)] bg-[var(--bg-elevated)]",
          "border border-[var(--border-default)]",
        ].join(" "),
      },
      size: {
        sm: "h-5 px-2   text-[length:var(--fs-xs)] rounded-[4px]",
        md: "h-6 px-2.5 text-[length:var(--fs-xs)] rounded-[5px]",
        lg: "h-7 px-3   text-[length:var(--fs-sm)] rounded-[6px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
