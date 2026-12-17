import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border",
  {
    variants: {
      variant: {
        default:
          "bg-(--bg-elevated) text-(--text-secondary) border-(--border-default)",
        rose:
          "bg-(--brand-rose-muted) text-(--brand-rose) border-(--border-accent)",
        /**
         * @deprecated Use `variant="rose"` instead. The kit's brand token
         * was renamed from `--brand-indigo` to `--brand-rose` (332° warm
         * rose hue). This alias preserves backward compatibility for any
         * external consumers; remove in a future major version.
         */
        indigo:
          "bg-(--brand-rose-muted) text-(--brand-rose) border-(--border-accent)",
        coral:
          "bg-(--brand-coral-muted) text-(--brand-coral) border-(--brand-coral-muted)",
        active:
          "bg-[var(--glow-success-soft)] text-(--status-active) border-[var(--glow-success)]",
        away:
          "bg-[var(--glow-warning-soft)] text-(--status-away) border-[var(--glow-warning)]",
        leave:
          "bg-(--brand-coral-muted) text-(--status-leave) border-(--brand-coral-muted)",
        offline:
          "bg-(--bg-elevated) text-(--text-tertiary) border-(--border-default)",
        pending:
          "bg-(--brand-rose-muted) text-(--brand-rose) border-(--border-accent)",
        success:
          "bg-[var(--glow-success-soft)] text-(--status-active) border-[var(--glow-success)]",
        error:
          "bg-[var(--glow-danger-soft)] text-(--status-error) border-[var(--glow-danger)]",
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

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { badgeVariants };
