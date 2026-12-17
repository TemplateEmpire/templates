import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium font-mono border",
  {
    variants: {
      variant: {
        default: "bg-(--bg-elevated) text-(--text-secondary) border-(--border-default)",
        cyan: "bg-(--brand-violet-muted) text-(--brand-violet) border-(--border-accent)",
        amber: "bg-(--brand-amber-muted) text-(--brand-amber) border-[var(--glow-amber)]",
        running: "bg-[var(--glow-success-soft)] text-(--status-running) border-[var(--glow-success)]",
        error: "bg-[var(--glow-danger-soft)] text-(--status-error) border-[var(--glow-danger)]",
        paused: "bg-[var(--glow-paused-soft)] text-(--status-paused) border-[var(--glow-paused)]",
        idle: "bg-(--bg-elevated) text-(--text-tertiary) border-(--border-default)",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
