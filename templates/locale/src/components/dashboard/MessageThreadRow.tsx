/* MessageThreadRow — single inbox row used on /dashboard/messages.
 * Shows guest avatar, channel-source badge, property name, message preview,
 * timestamp, and an unread dot when applicable.
 */
"use client";

import { DEMO_NOW, type Message, type ChannelId } from "@/lib/locale-mock-data";
import { cn } from "@/lib/utils";

interface MessageThreadRowProps {
  message: Message;
  guestName: string;
  guestInitials: string;
  propertyName: string;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

const CHANNEL_LABEL: Record<ChannelId, string> = {
  airbnb: "Airbnb",
  booking: "Booking.com",
  vrbo: "VRBO",
  expedia: "Expedia",
  direct: "Direct",
};

const CHANNEL_SEVERITY: Record<ChannelId, "success" | "info" | "warning"> = {
  airbnb: "success",
  booking: "info",
  vrbo: "warning",
  expedia: "info",
  direct: "success",
};

function formatStamp(iso: string): string {
  const t = new Date(iso);
  const now = new Date(DEMO_NOW);
  const day = (d: Date) => d.toISOString().slice(0, 10);
  const sameDay = day(t) === day(now);
  if (sameDay) {
    return t.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  }
  const yesterday = new Date(now);
  yesterday.setUTCDate(now.getUTCDate() - 1);
  if (day(t) === day(yesterday)) return "Yesterday";
  return t.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function MessageThreadRow({
  message,
  guestName,
  guestInitials,
  propertyName,
  isActive = false,
  onClick,
  className,
}: MessageThreadRowProps) {
  const sev = CHANNEL_SEVERITY[message.channel];
  const channelLabel = CHANNEL_LABEL[message.channel];
  const unread = !message.isRead && message.fromGuest;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      aria-label={`Message thread with ${guestName} via ${channelLabel}, ${propertyName}${unread ? ", unread" : ""}`}
      className={cn(
        "group flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
        isActive
          ? "border-[var(--brand-accent)]/50 bg-[var(--brand-accent)]/8"
          : "border-white/6 bg-[var(--bg-surface)] hover:border-[var(--brand-accent)]/20 hover:bg-[var(--bg-elevated)]",
        className,
      )}
    >
      {/* Avatar */}
      <div className="relative shrink-0">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold"
          style={{
            background: "color-mix(in oklch, var(--brand-accent) 18%, transparent)",
            color: "var(--brand-accent)",
            border: "1px solid color-mix(in oklch, var(--brand-accent) 30%, transparent)",
          }}
          aria-hidden="true"
        >
          {guestInitials}
        </div>
        {unread && (
          <span
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-surface)]"
            style={{ background: "var(--brand-accent)" }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-0.5 flex items-center gap-2">
          <span
            className={cn(
              "truncate text-sm",
              unread ? "font-semibold text-[var(--text-primary)]" : "font-medium text-[var(--text-primary)]",
            )}
          >
            {guestName}
          </span>
          <span
            className="shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
            style={{
              color: `var(--severity-${sev})`,
              background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
              borderColor: `color-mix(in srgb, var(--severity-${sev}) 22%, transparent)`,
            }}
          >
            {channelLabel}
          </span>
          <time
            className="ml-auto shrink-0 text-[11px] text-[var(--text-tertiary)]"
            dateTime={message.timestamp}
          >
            {formatStamp(message.timestamp)}
          </time>
        </div>
        <p className="truncate text-[11px] text-[var(--text-tertiary)]">{propertyName}</p>
        <p
          className={cn(
            "mt-1 truncate text-xs",
            unread ? "text-[var(--text-secondary)]" : "text-[var(--text-tertiary)]",
          )}
        >
          {message.snippet}
        </p>
      </div>
    </button>
  );
}
