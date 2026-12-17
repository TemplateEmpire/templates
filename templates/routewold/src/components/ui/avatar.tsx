import * as React from "react";
import { cn } from "@/lib/utils";

// ─── Avatar ───────────────────────────────────────────────────────────────────

interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "default" | "lg";
}

const sizeClasses = {
  sm: "size-7 text-xs",
  default: "size-9 text-sm",
  lg: "size-12 text-base",
};

function Avatar({ className, size = "default", children, ...props }: AvatarProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[var(--accent-subtle)] text-[var(--accent-text)] font-semibold shrink-0 select-none",
        sizeClasses[size],
        className,
      )}
      aria-hidden="true"
      {...props}
    >
      {children}
    </span>
  );
}

// ─── AvatarGroup ──────────────────────────────────────────────────────────────

interface AvatarGroupProps {
  initials: string[];
  max?: number;
  size?: "sm" | "default" | "lg";
  className?: string;
}

function AvatarGroup({ initials, max = 3, size = "sm", className }: AvatarGroupProps) {
  const visible = initials.slice(0, max);
  const overflow = initials.length - max;

  return (
    <div className={cn("flex -space-x-2", className)} aria-label="Team members">
      {visible.map((init, i) => (
        <Avatar
          key={i}
          size={size}
          className="ring-2 ring-[var(--bg-deep)]"
        >
          {init}
        </Avatar>
      ))}
      {overflow > 0 && (
        <Avatar
          size={size}
          className="ring-2 ring-[var(--bg-deep)] bg-[var(--bg-elevated)] text-[var(--text-tertiary)]"
        >
          +{overflow}
        </Avatar>
      )}
    </div>
  );
}

export { Avatar, AvatarGroup };
