import { cn } from "@/lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const sizeClasses: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[9px]",
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-14 w-14 text-base",
};

interface AvatarProps {
  name: string;
  initials?: string;
  color?: string;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({
  name,
  initials,
  color = "var(--brand-indigo)",
  size = "md",
  className,
}: AvatarProps) {
  const letters =
    initials ??
    name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 select-none",
        sizeClasses[size],
        className,
      )}
      style={{ background: color }}
      aria-label={name}
      role="img"
    >
      {letters}
    </span>
  );
}
