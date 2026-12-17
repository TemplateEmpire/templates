/* RoomStatusTile — Clean / Dirty / In Progress / Do Not Disturb tile used on
 * /dashboard/housekeeping. Status colour pulls from severity tokens with a
 * dedicated DND treatment (info-blue) so all four statuses are
 * instantly distinguishable.
 */
"use client";

import { Sparkles, Brush, AlertCircle, MoonStar, User } from "lucide-react";
import { DEMO_NOW, type Room, type RoomStatus } from "@/lib/locale-mock-data";
import { cn } from "@/lib/utils";

interface RoomStatusTileProps {
  room: Room;
  /** Property name to display under the unit name. */
  propertyName: string;
  /** Optional click handler — when present, tile becomes a button. */
  onClick?: () => void;
  /** Optional toggle handler for bulk-select mode. */
  selected?: boolean;
  onToggle?: () => void;
  className?: string;
}

const STATUS_CONFIG: Record<
  RoomStatus,
  { label: string; sev: "success" | "warning" | "info"; Icon: typeof Sparkles; ariaWord: string }
> = {
  Clean: { label: "Clean", sev: "success", Icon: Sparkles, ariaWord: "Clean" },
  Dirty: { label: "Dirty", sev: "warning", Icon: Brush, ariaWord: "Dirty, needs cleaning" },
  InProgress: { label: "In progress", sev: "info", Icon: AlertCircle, ariaWord: "Cleaning in progress" },
  DoNotDisturb: { label: "DND", sev: "info", Icon: MoonStar, ariaWord: "Do not disturb" },
};

function formatRelative(iso: string): string {
  const now = new Date(DEMO_NOW).getTime();
  const t = new Date(iso).getTime();
  const diffMin = Math.round((now - t) / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  return `${diffDay}d ago`;
}

export function RoomStatusTile({
  room,
  propertyName,
  onClick,
  selected,
  onToggle,
  className,
}: RoomStatusTileProps) {
  const cfg = STATUS_CONFIG[room.status];
  const Icon = cfg.Icon;
  const sev = cfg.sev;

  const tileClasses = cn(
    "group relative flex w-full flex-col rounded-xl border p-4 text-left transition-all",
    selected
      ? "border-[var(--brand-accent)]/60 bg-[var(--brand-accent)]/8"
      : "border-white/8 bg-[var(--bg-surface)] hover:border-[var(--brand-accent)]/20",
    className,
  );

  // Status border accent — coloured strip down the left edge.
  const accentStripStyle = {
    borderLeftWidth: "3px",
    borderLeftColor: `color-mix(in srgb, var(--severity-${sev}) 55%, transparent)`,
  };

  // The tile is interactive: prefer a real <button> when an action is provided.
  // Without a handler the tile is a static <article> (display-only on small
  // screens or read-only views).
  const interactive = !!(onClick || onToggle);

  const Content = (
    <>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
          style={{
            color: `var(--severity-${sev})`,
            background: `color-mix(in srgb, var(--severity-${sev}) 12%, transparent)`,
            borderColor: `color-mix(in srgb, var(--severity-${sev}) 25%, transparent)`,
          }}
        >
          <Icon className="h-3 w-3" aria-hidden="true" />
          {cfg.label}
        </span>
        {onToggle && (
          <span
            className={cn(
              "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
              selected ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]" : "border-white/15",
            )}
            aria-hidden="true"
          >
            {selected && (
              <svg className="h-3 w-3 text-brand-accent-foreground" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
        )}
      </div>

      <p className="truncate text-sm font-medium text-[var(--text-primary)]">{room.unitName}</p>
      <p className="truncate text-[11px] text-[var(--text-tertiary)]">{propertyName}</p>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/6 pt-3">
        {room.assignee ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
            <User className="h-2.5 w-2.5" aria-hidden="true" />
            {room.assignee}
          </span>
        ) : (
          <span className="text-[11px] text-[var(--text-tertiary)] italic">Unassigned</span>
        )}
        <time
          className="text-[10px] text-[var(--text-tertiary)]"
          dateTime={room.lastUpdatedAt}
        >
          {formatRelative(room.lastUpdatedAt)}
        </time>
      </div>
    </>
  );

  const ariaLabel = `${room.unitName} at ${propertyName}, ${cfg.ariaWord}${room.assignee ? `, assigned to ${room.assignee}` : ", unassigned"}`;

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick ?? onToggle}
        aria-pressed={onToggle ? selected : undefined}
        aria-label={ariaLabel}
        className={tileClasses}
        style={accentStripStyle}
      >
        {Content}
      </button>
    );
  }

  return (
    <article
      className={tileClasses}
      style={accentStripStyle}
      aria-label={ariaLabel}
    >
      {Content}
    </article>
  );
}
