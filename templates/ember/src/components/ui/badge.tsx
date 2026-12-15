import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-(--accent) text-(--accent-fg)",
        secondary: "bg-(--muted) text-(--muted-fg)",
        // Dark-mode text uses the lighter coral stop (--p-accent-300, L≈0.80)
        // rather than --primary (--p-accent-400, L≈0.70): coral-on-coral/30 at
        // --primary gave only 4.43:1 (just under AA 4.5). The lighter stop lifts
        // it to ~6:1 and still re-hues with the accent ramp.
        success: "bg-(--primary)/10 text-(--primary) dark:bg-(--primary)/30 dark:text-(--p-accent-300)",
        destructive: "bg-(--destructive)/10 text-(--destructive) dark:bg-(--destructive)/30 dark:text-(--destructive)",
        outline: "border border-(--border) text-(--muted-fg)",
        primary: "bg-(--primary) text-(--primary-fg)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
