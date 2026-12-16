import { cn } from "@/lib/utils";

interface AvatarProps {
  initials: string;
  color?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  title?: string;
}

const sizeClasses = {
  xs: "h-5 w-5 text-[10px]",
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-11 w-11 text-base",
};

export function Avatar({
  initials,
  color,
  size = "md",
  className,
  title,
}: AvatarProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold text-white select-none shrink-0",
        sizeClasses[size],
        className,
      )}
      style={{ backgroundColor: color ?? "var(--brand-accent-solid)" }}
      title={title}
      aria-label={title ?? initials}
    >
      {initials}
    </span>
  );
}

interface AvatarGroupProps {
  members: { initials: string; color?: string; name?: string }[];
  max?: number;
  size?: AvatarProps["size"];
  className?: string;
}

export function AvatarGroup({
  members,
  max = 4,
  size = "sm",
  className,
}: AvatarGroupProps) {
  const visible = members.slice(0, max);
  const overflow = members.length - max;

  return (
    <div className={cn("flex -space-x-2", className)}>
      {visible.map((m, i) => (
        <Avatar
          key={i}
          initials={m.initials}
          color={m.color}
          size={size}
          title={m.name ?? m.initials}
          className="ring-2 ring-[var(--bg-base)]"
        />
      ))}
      {overflow > 0 && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full ring-2 ring-[var(--bg-base)] font-medium text-[var(--text-secondary)] bg-[var(--bg-elevated)] select-none",
            sizeClasses[size],
          )}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
