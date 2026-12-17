"use client";

import { useEffect, useMemo, useState } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import Link from "next/link";
import {
  Package,
  MapPin,
  Phone,
  Truck,
  Clock,
  Check,
  ChevronDown,
  ChevronUp,
  Star,
  WifiOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import type { Shipment, Driver, Vehicle, ShipmentStatus } from "@/lib/mock-data";
import { SITE } from "@/lib/site";
import { useConnectionStatus } from "@/hooks/use-connection-status";

/*
 * Customer tracking view — public, white-label-ready surface.
 *
 * No auth. No sidebar. No chrome from the app shell.
 */

const STEP_ORDER: { key: ShipmentStatus; label: string }[] = [
  { key: "pending", label: "Order received" },
  { key: "picked-up", label: "Picked up" },
  { key: "in-transit", label: "In transit" },
  { key: "out-for-delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

const DROP_PREFS = [
  { id: "door", label: "Leave at door" },
  { id: "neighbour", label: "With neighbour" },
  { id: "safe", label: "Safe place" },
  { id: "reschedule", label: "Reschedule" },
] as const;

interface TrackingViewProps {
  shipment: Shipment;
  driver: Driver | null;
  vehicle: Vehicle | null;
}

export function TrackingView({ shipment, driver, vehicle }: TrackingViewProps) {
  const [dropPref, setDropPref] = useState<(typeof DROP_PREFS)[number]["id"] | null>(
    "door",
  );
  const [rating, setRating] = useState<number>(0);
  const [tipAmount, setTipAmount] = useState<number>(0);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const { motionEnabled } = useMotionPreference();
  const connection = useConnectionStatus();
  const isOffline = connection === "offline";
  // SSR-safe hydration gate: only mount the SVG <animate> children after
  // the first client commit. Avoids element-shape hydration mismatches
  // when motionEnabled / isOffline differ between SSR and client.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration gate
  useEffect(() => setMounted(true), []);
  const pulseActive = mounted && motionEnabled && !isOffline;

  useEffect(() => {
    const tick = globalThis.setInterval(() => setNow(new Date()), 60_000);
    return () => globalThis.clearInterval(tick);
  }, []);

  const currentStepIndex = STEP_ORDER.findIndex(
    (s) => s.key === shipment.status,
  );
  const isDelivered = shipment.status === "delivered";
  const isFailed = shipment.status === "failed";

  const eta = useMemo(() => {
    if (isDelivered) return null;
    const target = new Date(shipment.estimatedDelivery + "T13:30:00Z");
    const diffMs = target.getTime() - now.getTime();
    if (diffMs <= 0) return { h: 0, m: 0, late: true };
    const h = Math.floor(diffMs / 3_600_000);
    const m = Math.floor((diffMs % 3_600_000) / 60_000);
    return { h, m, late: false };
  }, [shipment.estimatedDelivery, isDelivered, now]);

  return (
    <div className="min-h-dvh bg-[var(--bg-deep)]">
      {/* Minimal header — brand-only, no site nav */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-[var(--text-primary)]"
          >
            <span
              className="flex size-8 items-center justify-center rounded-md font-bold text-[var(--accent-foreground)]"
              style={{ backgroundColor: "var(--accent)" }}
              aria-hidden="true"
            >
              {SITE.name.charAt(0)}
            </span>
            <span className="font-semibold">{SITE.name}</span>
          </Link>
          <a
            href="tel:+441234567890"
            className="inline-flex items-center gap-2 rounded-md border border-[var(--border-default)] px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[44px]"
          >
            <Phone className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Support</span>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10 md:px-8 md:py-14">
        {/* Status hero — ETA or delivered */}
        <section className="mb-10" aria-labelledby="status-heading">
          <div className="mb-2 flex items-center gap-2">
            <Package className="size-4 text-[var(--text-tertiary)]" aria-hidden="true" />
            <span className="font-mono text-xs text-[var(--text-tertiary)]">
              {shipment.trackingId}
            </span>
          </div>
          <h1
            id="status-heading"
            className="font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-4xl)", lineHeight: 1.05, letterSpacing: "-0.02em" }}
          >
            {isDelivered
              ? "Delivered"
              : isFailed
                ? "Delivery failed"
                : shipment.status === "out-for-delivery"
                  ? "Out for delivery"
                  : "On the way"}
          </h1>
          {eta && !isDelivered && !isFailed ? (
            <p className="mt-3 text-[var(--text-secondary)]" style={{ fontSize: "var(--fs-lg)" }}>
              {eta.late ? (
                <span className="text-[var(--status-delayed-text)]">
                  ETA passed. Updating shortly
                </span>
              ) : (
                <>
                  Arriving in{" "}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {eta.h > 0 ? `${eta.h}h ` : ""}
                    {eta.m}m
                  </span>{" "}
                  · {shipment.destinationCity}
                </>
              )}
            </p>
          ) : isDelivered ? (
            <p className="mt-3 text-[var(--text-secondary)]" style={{ fontSize: "var(--fs-lg)" }}>
              Your order arrived. Thanks for using {SITE.name}.
            </p>
          ) : null}
        </section>

        {/* 5-step progress stepper */}
        <section className="mb-10" aria-label="Delivery progress">
          <ol className="flex items-start justify-between gap-1">
            {STEP_ORDER.map((step, i) => {
              const done = i <= currentStepIndex;
              const active = i === currentStepIndex && !isDelivered && !isFailed;
              return (
                <li
                  key={step.key}
                  className="flex flex-1 flex-col items-center gap-2 text-center"
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      done
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-tertiary)]"
                    } ${active ? "ring-4 ring-[var(--accent)]/25" : ""}`}
                    aria-hidden="true"
                  >
                    {done ? <Check className="size-4" /> : i + 1}
                  </span>
                  <span
                    className={`text-[11px] leading-tight sm:text-xs ${
                      done ? "text-[var(--text-primary)]" : "text-[var(--text-tertiary)]"
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
          {/* Line between steps (behind) */}
          <div className="relative -mt-[38px] mb-8 h-0.5 bg-[var(--border-default)]">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-500"
              style={{
                width: `${(Math.max(currentStepIndex, 0) / (STEP_ORDER.length - 1)) * 100}%`,
              }}
            />
          </div>
        </section>

        {/*
         * Offline fallback. Uses useConnectionStatus() which watches
         * navigator.onLine; swap with a real signal (driver device
         * heartbeat) when wiring to your backend.
         */}
        {isOffline && !isDelivered && !isFailed && (
          <section
            aria-label="Tracking temporarily unavailable"
            className="mb-6 flex items-start gap-3 rounded-xl border border-[var(--status-delayed-text)]/30 bg-[var(--status-delayed-bg)] p-4"
          >
            <WifiOff
              className="mt-0.5 size-5 shrink-0 text-[var(--status-delayed-text)]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-[var(--text-primary)]">
                Where&rsquo;s your driver?
              </p>
              <p className="mt-1 text-[var(--text-secondary)]">
                We&rsquo;ve temporarily lost GPS with this vehicle. Last seen
                near{" "}
                <span className="font-medium text-[var(--text-primary)]">
                  {shipment.destinationCity}
                </span>
                . Your ETA hasn&rsquo;t changed. Tracking will resume
                automatically when signal returns.
              </p>
            </div>
          </section>
        )}

        {/* Route preview */}
        <section className="mb-10" aria-label="Route preview">
          <div
            className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            style={{ aspectRatio: "21 / 9" }}
          >
            <svg
              viewBox="0 0 600 260"
              className="absolute inset-0 size-full"
              aria-hidden="true"
            >
              {/* Grid */}
              <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  className="text-[var(--border-subtle)]"
                />
              </pattern>
              <rect width="600" height="260" fill="url(#grid)" />

              {/* Route line */}
              <path
                d="M 40 200 Q 150 100 280 140 T 560 60"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="1 0"
                opacity="0.7"
              />
              <path
                d="M 40 200 Q 150 100 280 140"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Origin */}
              <circle cx="40" cy="200" r="8" fill="var(--text-tertiary)" />
              <circle cx="40" cy="200" r="3" fill="var(--bg-deep)" />

              {/* Destination */}
              <circle cx="560" cy="60" r="8" fill="var(--accent)" />
              <circle cx="560" cy="60" r="3" fill="var(--bg-deep)" />

              {/* Vehicle marker — animated pulse. Desaturates + ring-only
                  when offline per research §1 ("Offline: Opacity 50%,
                  desaturation, radial fade"). */}
              <g
                transform="translate(280, 140)"
                style={{
                  opacity: isOffline ? 0.5 : 1,
                  filter: isOffline ? "grayscale(1)" : undefined,
                  transition: "opacity 500ms ease, filter 500ms ease",
                }}
              >
                <circle r="18" fill="var(--accent)" opacity="0.18">
                  {pulseActive && (
                    <>
                      <animate
                        attributeName="r"
                        values="10;20;10"
                        dur="2.2s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.4;0;0.4"
                        dur="2.2s"
                        repeatCount="indefinite"
                      />
                    </>
                  )}
                </circle>
                <circle r="9" fill="var(--accent)" stroke="var(--bg-deep)" strokeWidth="2" />
              </g>

              {/* Labels */}
              <text
                x="40"
                y="230"
                fill="var(--text-secondary)"
                fontSize="11"
                fontFamily="system-ui"
              >
                {shipment.originCity}
              </text>
              <text
                x="560"
                y="45"
                fill="var(--text-primary)"
                fontSize="11"
                fontFamily="system-ui"
                textAnchor="end"
                fontWeight="600"
              >
                {shipment.destinationCity}
              </text>
            </svg>
          </div>
        </section>

        {/* Driver card */}
        {driver ? (
          <section className="mb-10" aria-labelledby="driver-heading">
            <h2
              id="driver-heading"
              className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
            >
              Your driver
            </h2>
            <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <Avatar>{driver.initials}</Avatar>
              <div className="flex-1">
                <p className="font-semibold text-[var(--text-primary)]">{driver.name}</p>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-[var(--text-tertiary)]">
                  <span className="flex items-center gap-1">
                    <Star
                      className="size-3 fill-[var(--accent)] text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                    {driver.rating.toFixed(1)}
                  </span>
                  {vehicle ? (
                    <span className="flex items-center gap-1">
                      <Truck className="size-3" aria-hidden="true" />
                      {vehicle.identifier}
                    </span>
                  ) : null}
                </div>
              </div>
              <a
                href={`tel:${driver.phone}`}
                className="flex size-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] min-h-[44px] min-w-[44px]"
                aria-label={`Call ${driver.name}`}
              >
                <Phone className="size-4" aria-hidden="true" />
              </a>
            </div>
          </section>
        ) : null}

        {/* Delivery options (hidden once delivered) */}
        {!isDelivered && !isFailed ? (
          <section className="mb-10" aria-labelledby="drop-heading">
            <h2
              id="drop-heading"
              className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
            >
              Delivery preference
            </h2>
            <fieldset className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <legend className="sr-only">Where should we leave this parcel?</legend>
              {DROP_PREFS.map((pref) => {
                const selected = dropPref === pref.id;
                return (
                  <label
                    key={pref.id}
                    className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-3 text-sm min-h-[48px] transition-colors ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text-primary)]"
                        : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="drop-pref"
                      value={pref.id}
                      checked={selected}
                      onChange={() => setDropPref(pref.id)}
                      className="sr-only"
                    />
                    {pref.label}
                  </label>
                );
              })}
            </fieldset>
            <p className="mt-2 text-xs text-[var(--text-tertiary)]">
              Your driver will be notified of any change.
            </p>
          </section>
        ) : null}

        {/* Delivered-state rate + tip */}
        {isDelivered ? (
          <section className="mb-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="mb-4 font-semibold text-[var(--text-primary)]">
              How did we do?
            </h2>
            <div
              className="mb-4 flex items-center gap-1"
              role="radiogroup"
              aria-label="Rate this delivery"
            >
              {[1, 2, 3, 4, 5].map((n) => {
                const on = n <= rating;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setRating(n)}
                    className="flex size-12 items-center justify-center rounded-full hover:bg-[var(--bg-elevated)] min-h-[48px] min-w-[48px]"
                    aria-label={`${n} star${n === 1 ? "" : "s"}`}
                  >
                    <Star
                      className={`size-6 transition-colors ${
                        on
                          ? "fill-[var(--accent)] text-[var(--accent-text)]"
                          : "text-[var(--text-tertiary)]"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            <p className="mb-2 text-sm text-[var(--text-secondary)]">Leave a tip</p>
            <div className="flex flex-wrap gap-2">
              {[0, 2, 5, 10].map((amt) => {
                const selected = tipAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTipAmount(amt)}
                    className={`min-h-[48px] rounded-lg border px-4 text-sm font-medium transition-colors ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {amt === 0 ? "No tip" : `£${amt}`}
                  </button>
                );
              })}
            </div>
            {(rating > 0 || tipAmount > 0) ? (
              <button
                type="button"
                className="mt-5 w-full rounded-lg bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] min-h-[48px]"
              >
                Submit feedback
              </button>
            ) : null}
          </section>
        ) : null}

        {/* Events timeline (collapsible) */}
        <section aria-labelledby="timeline-heading">
          <button
            type="button"
            onClick={() => setTimelineOpen((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left min-h-[48px]"
            aria-expanded={timelineOpen}
          >
            <span
              id="timeline-heading"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Delivery timeline · {shipment.events.length} updates
            </span>
            {timelineOpen ? (
              <ChevronUp className="size-4 text-[var(--text-tertiary)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-4 text-[var(--text-tertiary)]" aria-hidden="true" />
            )}
          </button>
          {timelineOpen ? (
            <ol className="mt-3 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              {[...shipment.events].reverse().map((event, i) => (
                <li key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`size-2.5 rounded-full ${
                        i === 0 ? "bg-[var(--accent)]" : "bg-[var(--text-tertiary)]"
                      }`}
                      aria-hidden="true"
                    />
                    {i < shipment.events.length - 1 ? (
                      <span className="mt-1 w-px flex-1 bg-[var(--border-default)]" />
                    ) : null}
                  </div>
                  <div className="flex-1 pb-3">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={i === 0 ? "blue" : "default"}
                        className="text-[10px]"
                      >
                        {event.status.replace(/-/g, " ")}
                      </Badge>
                      <span className="text-xs text-[var(--text-tertiary)]">
                        {new Date(event.timestamp).toLocaleString("en-GB", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "UTC",
                        })}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-primary)]">
                      {event.note}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                      <MapPin className="size-3" aria-hidden="true" />
                      {event.location}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </section>

        {/* Shipment metadata footer */}
        <section className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              From
            </p>
            <p className="mt-1 text-[var(--text-primary)]">{shipment.originCity}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              To
            </p>
            <p className="mt-1 text-[var(--text-primary)]">{shipment.destinationCity}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              Weight
            </p>
            <p className="mt-1 text-[var(--text-primary)]">{shipment.weightKg} kg</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              ETA
            </p>
            <p className="mt-1 flex items-center gap-1 text-[var(--text-primary)]">
              <Clock className="size-3" aria-hidden="true" />
              {new Date(shipment.estimatedDelivery).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                timeZone: "UTC",
              })}
            </p>
          </div>
        </section>

        <p className="mt-10 text-center text-xs text-[var(--text-tertiary)]">
          Need help?{" "}
          <a
            href="/contact/"
            className="text-[var(--accent-text)] underline underline-offset-4"
          >
            Contact support
          </a>{" "}
          · Tracking ID{" "}
          <span className="font-mono">{shipment.trackingId}</span>
        </p>
      </main>
    </div>
  );
}
