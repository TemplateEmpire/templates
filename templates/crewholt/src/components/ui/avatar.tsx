import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none",
  {
    variants: {
      size: {
        xs: "h-6 w-6 text-[10px]",
        sm: "h-8 w-8 text-xs",
        md: "h-10 w-10 text-sm",
        lg: "h-12 w-12 text-base",
        xl: "h-16 w-16 text-lg",
      },
    },
    defaultVariants: { size: "md" },
  }
);

type StatusType = "active" | "away" | "on-leave" | "offline" | "remote";

const statusClasses: Record<StatusType, string> = {
  active: "bg-(--status-active)",
  away: "bg-(--status-away)",
  "on-leave": "bg-(--status-leave)",
  offline: "bg-(--text-tertiary)",
  remote: "bg-(--brand-rose)",
};

interface AvatarProps extends VariantProps<typeof avatarVariants> {
  name: string;
  initials?: string;
  color?: string;
  status?: StatusType;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  name,
  initials,
  color = "var(--brand-rose)",
  status,
  size,
  className,
}: AvatarProps) {
  const letters = initials ?? getInitials(name);

  return (
    <span className={cn(avatarVariants({ size }), "relative", className)}>
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{ background: color }}
      />
      <span className="relative z-10 text-(--bg-deep)">{letters}</span>
      {status && (
        <span
          role="img"
          aria-label={`Status: ${status}`}
          className={cn(
            "absolute bottom-0 right-0 block rounded-full ring-2 ring-(--bg-surface)",
            statusClasses[status],
            size === "xs" || size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5"
          )}
        />
      )}
    </span>
  );
}
