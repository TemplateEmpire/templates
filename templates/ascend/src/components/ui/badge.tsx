import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium leading-none transition-colors",
  {
    variants: {
      variant: {
        default: "bg-(--bg-elevated) text-(--text-secondary)",
        emerald:
          "bg-(--brand-indigo-muted) text-(--brand-accent-text)",
        blue:
          "bg-(--brand-blue-muted) text-(--brand-blue)",
        xp: "bg-(--brand-xp-muted) text-(--brand-xp)",
        active:
          "bg-(--brand-indigo-muted) text-(--status-active)",
        pending:
          "bg-(--brand-blue-muted) text-(--status-pending)",
        warning:
          "bg-(--brand-xp-muted) text-(--status-away)",
        error:
          "bg-[var(--glow-danger-soft)] text-(--status-error)",
        // Skill level variants
        none:         "bg-(--skill-none) text-(--text-secondary)",
        beginner:     "skill-beginner text-[10px]",
        intermediate: "skill-intermediate text-[10px]",
        advanced:     "skill-advanced text-[10px]",
        expert:       "skill-expert text-[10px]",
        // Course category
        technical:   "bg-(--brand-blue-muted) text-(--brand-blue)",
        leadership:  "bg-(--brand-indigo-muted) text-(--brand-accent-text)",
        data:        "bg-[var(--brand-blue-muted)] text-(--brand-blue)",
        design:      "bg-(--brand-xp-muted) text-(--brand-xp)",
        product:     "bg-(--brand-indigo-muted) text-(--brand-accent-text)",
        communication: "bg-(--bg-elevated) text-(--text-secondary)",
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
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
