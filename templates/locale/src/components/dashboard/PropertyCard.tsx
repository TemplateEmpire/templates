/* PropertyCard — used in /dashboard/properties grid and as the property-health
 * mini-card on the dashboard overview. Photo placeholder uses a tangerine
 * gradient with the property's first letter; developers drop in real photos via
 * `photoUrl` (relative path under public/, or hot-linked CDN URL).
 */
"use client";

import { MapPin, BedDouble, Bath, Users, Pause, Wrench } from "lucide-react";
import { OccupancyRingGauge } from "./OccupancyRingGauge";
import type { Property } from "@/lib/locale-mock-data";
import { cn } from "@/lib/utils";

interface PropertyCardProps {
  property: Property;
  /** When true, render a more compact version (overview row). */
  compact?: boolean;
  className?: string;
}

const STATUS_STYLE = {
  Active: {
    label: "Active",
    sev: "success" as const,
    Icon: null,
  },
  Paused: {
    label: "Paused",
    sev: "warning" as const,
    Icon: Pause,
  },
  Maintenance: {
    label: "Maintenance",
    sev: "info" as const,
    Icon: Wrench,
  },
};

/* Map property type / status to a postcard gradient class. Active villas
 * skew tropical, apartments sunset, hotels dusk, hostels dawn; paused or
 * maintenance pulls the dusk/midnight palette to read as "out of service". */
function compactGradientFor(p: Property): string {
  if (p.status === "Maintenance") return "bg-postcard-midnight";
  if (p.status === "Paused") return "bg-postcard-dusk";
  if (p.type === "Villa") return "bg-postcard-tropics";
  if (p.type === "Hotel") return "bg-postcard-dusk";
  if (p.type === "Hostel") return "bg-postcard-dawn";
  return "bg-postcard-sunset";
}

function StatusBadge({ status }: { status: Property["status"] }) {
  const cfg = STATUS_STYLE[status];
  const Icon = cfg.Icon;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
      style={{
        color: `var(--severity-${cfg.sev})`,
        background: `color-mix(in srgb, var(--severity-${cfg.sev}) 12%, transparent)`,
        borderColor: `color-mix(in srgb, var(--severity-${cfg.sev}) 25%, transparent)`,
      }}
    >
      {Icon && <Icon className="h-2.5 w-2.5" aria-hidden="true" />}
      {cfg.label}
    </span>
  );
}

function PhotoPlaceholder({ name, photoUrl }: { name: string; photoUrl: string }) {
  // Real photos slot in via `photoUrl`. Until the developer drops images into
  // /public/properties/, we render a deterministic gradient swatch with the
  // property's first letter as visual anchor.
  return (
    <div
      className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-xl border border-white/8"
      style={{
        background:
          "linear-gradient(135deg, color-mix(in oklch, var(--brand-accent) 50%, transparent), color-mix(in oklch, var(--brand-accent) 15%, transparent))",
      }}
      aria-hidden="true"
    >
      <span
        className="font-display text-5xl font-normal text-brand-accent-foreground opacity-80"
      >
        {name.charAt(0)}
      </span>
      {/* photoUrl is a developer-replaceable placeholder path; do not render the
          path itself, only the gradient. The path is preserved for future
          <img> wiring once developers add /public/properties assets. */}
      <span className="sr-only">{photoUrl}</span>
    </div>
  );
}

export function PropertyCard({ property, compact = false, className }: PropertyCardProps) {
  const { name, city, country, type, bedrooms, bathrooms, maxGuests, occupancyPct, nightlyRate, currency, status, photoUrl } = property;
  const rateLabel = currency === "USD" ? `$${nightlyRate}` : currency === "GBP" ? `£${nightlyRate}` : `€${nightlyRate}`;

  if (compact) {
    /* Compact = property-health rail mini-postcard: gradient photo-strip on
     * the left with city tag overlay, caption strip on the right with name +
     * rate + occupancy chip. Matches the travel-magazine identity used in
     * the hero collage and the marketing postcard grid. */
    const gradient = compactGradientFor(property);
    return (
      <div
        className={cn(
          "group flex items-stretch overflow-hidden rounded-xl border border-white/8 bg-[var(--bg-surface)] transition-colors hover:border-[var(--brand-accent)]/30",
          className,
        )}
      >
        {/* Gradient photo-strip with city tag */}
        <div className={cn("relative w-24 shrink-0", gradient)} aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "linear-gradient(to top, var(--scrim-overlay-strong) 0%, transparent 50%)",
            }}
          />
          <div className="absolute bottom-1.5 left-1.5 right-1.5 truncate text-[9px] font-bold uppercase tracking-[0.18em] text-white/95 drop-shadow-sm">
            {city}
          </div>
          <div className="absolute top-1.5 right-1.5 rounded-sm bg-white/95 px-1 py-px text-[9px] font-bold tabular-nums text-brand-accent-foreground">
            {occupancyPct}%
          </div>
        </div>

        {/* Caption strip */}
        <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <p
              className="truncate font-display text-sm font-normal leading-tight text-[var(--text-primary)]"
              style={{ fontFeatureSettings: "'liga' 1, 'dlig' 1" }}
            >
              {name}
            </p>
            <p className="truncate text-[11px] text-[var(--text-tertiary)]">
              {rateLabel} / night · {type}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: "var(--brand-accent-text)" }}
            >
              {occupancyPct}% occ
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      className={cn(
        "group flex flex-col rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-5 transition-all duration-300 hover:border-[var(--brand-accent)]/20 hover:shadow-[0_0_30px_var(--brand-glow)]",
        className,
      )}
      aria-labelledby={`${property.id}-name`}
    >
      <div className="mb-4">
        <PhotoPlaceholder name={name} photoUrl={photoUrl} />
      </div>

      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`${property.id}-name`} className="truncate text-base font-semibold text-[var(--text-primary)]">
            {name}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            {city}, {country}
          </p>
        </div>
        <OccupancyRingGauge value={occupancyPct} size={48} strokeWidth={4} />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1">
          <BedDouble className="h-3 w-3" aria-hidden="true" />
          {bedrooms} BR
        </span>
        <span className="inline-flex items-center gap-1">
          <Bath className="h-3 w-3" aria-hidden="true" />
          {bathrooms} BA
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-3 w-3" aria-hidden="true" />
          {maxGuests}
        </span>
        <span className="ml-auto rounded-md border border-white/8 bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] uppercase tracking-wider">
          {type}
        </span>
      </div>

      <div className="mt-auto flex items-end justify-between border-t border-white/6 pt-3">
        <div>
          <p className="text-xs text-[var(--text-tertiary)]">Nightly rate</p>
          <p className="font-display text-xl font-normal text-[var(--text-primary)]">{rateLabel}</p>
        </div>
        <StatusBadge status={status} />
      </div>
    </article>
  );
}
