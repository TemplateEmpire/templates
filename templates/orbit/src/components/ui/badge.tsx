import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--brand-accent-subtle)] text-[var(--brand-accent-text)] border border-[var(--brand-accent-solid)]/20",
        secondary:
          "bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-default)]",
        teal:
          "bg-[var(--brand-teal-glow)] text-[var(--brand-teal)] border border-[var(--brand-teal)]/20",
        success:
          "bg-[var(--glow-status-done-faint)] text-[var(--status-success-text)] border border-[var(--glow-status-done-soft)]",
        warning:
          "bg-[var(--glow-priority-medium-faint)] text-[var(--status-medium-text)] border border-[var(--glow-priority-medium-soft)]",
        destructive:
          "bg-[var(--glow-danger-faint)] text-[var(--status-urgent-text)] border border-[var(--glow-danger-soft)]",
        outline:
          "text-[var(--text-secondary)] border border-[var(--border-default)] bg-transparent",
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

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
