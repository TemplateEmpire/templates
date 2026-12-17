/* GuestDirectoryRow — guest directory row used on /dashboard/guests.
 * Avatar + name + nationality flag + total stays + average rating + last
 * stay context + link to message thread.
 */
"use client";

import Link from "next/link";
import { Star, MessageSquare } from "lucide-react";
import { flagEmoji } from "@/lib/locale-mock-data";
import type { Guest } from "@/lib/locale-mock-data";
import { cn } from "@/lib/utils";

interface GuestDirectoryRowProps {
  guest: Guest;
  /** Resolved name of the guest's last-stay property (when known). */
  lastStayPropertyName?: string;
  className?: string;
}

function formatLastStay(iso?: string): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function GuestDirectoryRow({
  guest,
  lastStayPropertyName,
  className,
}: GuestDirectoryRowProps) {
  const fullName = `${guest.firstName} ${guest.lastName}`;
  const flag = flagEmoji(guest.countryCode);
  const lastStayDate = formatLastStay(guest.lastStayDate);

  return (
    <article
      className={cn(
        "grid items-center gap-4 rounded-xl border border-white/6 bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--brand-accent)]/20",
        "grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1.6fr_1fr_1fr_auto]",
        className,
      )}
      aria-labelledby={`${guest.id}-name`}
    >
      {/* Avatar */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
        style={{
          background: "color-mix(in oklch, var(--brand-accent) 18%, transparent)",
          color: "var(--brand-accent-text)",
          border: "1px solid color-mix(in oklch, var(--brand-accent) 30%, transparent)",
        }}
        aria-hidden="true"
      >
        {guest.initials}
      </div>

      {/* Name + nationality */}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p id={`${guest.id}-name`} className="truncate text-sm font-medium text-[var(--text-primary)]">
            {fullName}
          </p>
          <span
            className="shrink-0 text-base leading-none"
            role="img"
            aria-label={guest.countryName}
          >
            {flag}
          </span>
        </div>
        <p className="truncate text-xs text-[var(--text-tertiary)]">{guest.email}</p>
      </div>

      {/* Stays + rating (hidden on mobile, shown sm+) */}
      <div className="hidden sm:block">
        <div className="flex items-center gap-1 text-sm text-[var(--text-primary)]">
          <span className="font-semibold tabular-nums">{guest.totalStays}</span>
          <span className="text-xs text-[var(--text-tertiary)]">stays</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
          <Star className="h-3 w-3 fill-current text-[var(--brand-accent)]" aria-hidden="true" />
          <span className="tabular-nums">{guest.avgRatingGiven.toFixed(1)}</span>
          <span>given</span>
        </div>
      </div>

      {/* Last stay context (hidden on mobile, shown sm+) */}
      <div className="hidden min-w-0 sm:block">
        <p className="truncate text-xs text-[var(--text-secondary)]">
          {lastStayPropertyName ?? "No prior stay"}
        </p>
        <p className="truncate text-[11px] text-[var(--text-tertiary)]">
          {guest.lastStayDate ? `Last: ${lastStayDate}` : ""}
        </p>
      </div>

      {/* Message link */}
      <div className="shrink-0">
        {guest.threadId ? (
          <Link
            href={`/dashboard/messages/?thread=${guest.threadId}`}
            aria-label={`Open message thread with ${fullName}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/8 text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-accent)]/40 hover:text-[var(--brand-accent)]"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            className="inline-flex h-11 w-11 items-center justify-center text-[var(--text-tertiary)] opacity-40"
            role="img"
            aria-label="No message thread yet"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </article>
  );
}
