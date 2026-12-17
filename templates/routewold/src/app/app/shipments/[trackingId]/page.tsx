import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  MapPin,
  Package,
  Route as RouteIcon,
  Truck,
  User,
  FileText,
  PenLine,
  Camera,
  Mail,
  Phone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ShipmentStatusBadge } from "@/components/app/shipment-status-badge";
import {
  SHIPMENTS,
  DRIVERS,
  VEHICLES,
  ROUTES,
  type ShipmentStatus,
} from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

/*
 * Shipment detail page.
 *
 * Vertical stepper through the shipment lifecycle with each event expanded out.
 * For delivered shipments, renders the POD record — photos, signature, exception
 * code, recipient note.
 *
 * Used from /app/shipments (expand-in-place was the list pattern; dedicated
 * route gives each shipment a permalinked operator view with customer-tracking +
 * POD-capture cross-links).
 */

export function generateStaticParams() {
  return SHIPMENTS.map((s) => ({ trackingId: s.trackingId }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}): Promise<Metadata> {
  const { trackingId } = await params;
  const shipment = SHIPMENTS.find((s) => s.trackingId === trackingId);
  if (!shipment) return { title: "Shipment" };
  return {
    title: `${shipment.trackingId} · ${shipment.description}`,
    description: `${shipment.originCity} → ${shipment.destinationCity}`,
  };
}

const STEP_ORDER: ShipmentStatus[] = [
  "pending",
  "picked-up",
  "in-transit",
  "out-for-delivery",
  "delivered",
];

export default async function ShipmentDetailPage({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}) {
  const { trackingId } = await params;
  const shipment = SHIPMENTS.find((s) => s.trackingId === trackingId);
  if (!shipment) notFound();

  const route = shipment.routeId
    ? ROUTES.find((r) => r.id === shipment.routeId) ?? null
    : null;
  const driver = route ? DRIVERS.find((d) => d.id === route.driverId) ?? null : null;
  const vehicle = route
    ? VEHICLES.find((v) => v.id === route.vehicleId) ?? null
    : null;

  const currentStepIndex = STEP_ORDER.indexOf(shipment.status);
  const isDelivered = shipment.status === "delivered";
  const isFailed = shipment.status === "failed";

  // Approximate cost attribution (demo). Real kit would pull from
  // COST_PER_DELIVERY or route-level finance records.
  const costGBP = (shipment.weightKg * 0.12 + 18).toFixed(2);
  const distanceKm = route?.totalDistanceKm ?? Math.round(240 + shipment.weightKg * 0.3);

  return (
    <div className="space-y-6">
      {/* Back link + title row */}
      <div className="space-y-2">
        <Link
          href="/app/shipments/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="size-3" aria-hidden="true" />
          All shipments
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="font-mono text-xs text-[var(--text-tertiary)]">
                {shipment.trackingId}
              </span>
              <ShipmentStatusBadge status={shipment.status} />
            </div>
            <h1
              className="font-bold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-2xl)" }}
            >
              {shipment.description}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <MapPin
                className="size-3.5 text-[var(--text-tertiary)]"
                aria-hidden="true"
              />
              {shipment.originCity}
              <span className="text-[var(--text-tertiary)]">→</span>
              {shipment.destinationCity}
            </p>
          </div>
          <Link
            href={`/track/${shipment.trackingId}/`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-default)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Customer view
            <ExternalLink className="size-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        {/* ── Left column: vertical stepper + POD record ─────────── */}
        <div className="space-y-5">
          {/* Vertical stepper */}
          <section
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            aria-labelledby="stepper-heading"
          >
            <h2
              id="stepper-heading"
              className="mb-5 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
            >
              <RouteIcon className="size-4" aria-hidden="true" />
              Lifecycle
            </h2>
            <ol className="space-y-0">
              {STEP_ORDER.map((statusKey, i) => {
                const eventForStep = shipment.events.find(
                  (e) => e.status === statusKey,
                );
                const done = i <= currentStepIndex;
                const current = i === currentStepIndex && !isDelivered && !isFailed;
                const isLast = i === STEP_ORDER.length - 1;
                return (
                  <li key={statusKey} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-semibold ${
                          done
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                            : "border-[var(--border-default)] bg-[var(--bg-base)] text-[var(--text-tertiary)]"
                        } ${current ? "ring-4 ring-[var(--accent)]/25" : ""}`}
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      {!isLast ? (
                        <span
                          className={`my-1 w-0.5 flex-1 ${done && i < currentStepIndex ? "bg-[var(--accent)]" : "bg-[var(--border-default)]"}`}
                          style={{ minHeight: 32 }}
                        />
                      ) : null}
                    </div>
                    <div className="flex-1 pb-5">
                      <p
                        className={`text-sm font-medium capitalize ${
                          done ? "text-[var(--text-primary)]" : "text-[var(--text-tertiary)]"
                        }`}
                      >
                        {statusKey.replace(/-/g, " ")}
                      </p>
                      {eventForStep ? (
                        <>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {eventForStep.note}
                          </p>
                          <p className="mt-1 flex items-center gap-2 text-[10px] text-[var(--text-tertiary)]">
                            <Clock className="size-2.5" aria-hidden="true" />
                            {new Date(eventForStep.timestamp).toLocaleString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                                timeZone: "UTC",
                              },
                            )}
                            <span className="text-[var(--text-tertiary)]">·</span>
                            <MapPin className="size-2.5" aria-hidden="true" />
                            {eventForStep.location}
                          </p>
                        </>
                      ) : (
                        <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                          {done ? "Recorded" : "Pending"}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* POD Record (only for delivered) */}
          {isDelivered ? (
            <section
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              aria-labelledby="pod-heading"
            >
              <h2
                id="pod-heading"
                className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
              >
                <FileText className="size-4" aria-hidden="true" />
                Proof of Delivery
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Photo placeholders */}
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                    Photos
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[0, 1].map((i) => (
                      <div
                        key={i}
                        className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[var(--border-subtle)]"
                        style={{
                          background: `linear-gradient(135deg, var(--accent-subtle), var(--bg-elevated))`,
                        }}
                      >
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Camera
                            className="size-6 text-[var(--accent-text)]"
                            aria-hidden="true"
                          />
                        </div>
                        <span className="absolute bottom-1 left-1 rounded bg-[var(--bg-deep)]/80 px-1.5 py-0.5 font-mono text-[9px] text-[var(--text-secondary)]">
                          #{i + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Signature placeholder */}
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                    Signature
                  </p>
                  <div className="flex aspect-[4/3] items-end justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
                    <svg
                      viewBox="0 0 200 60"
                      className="size-full"
                      aria-label="Recipient signature"
                    >
                      <path
                        d="M 10 40 Q 22 15 34 35 T 58 35 Q 70 28 82 38 T 106 38 Q 118 22 130 35 T 158 35 Q 170 30 185 32"
                        fill="none"
                        stroke="var(--text-primary)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="flex items-center gap-1 text-[10px] text-[var(--text-tertiary)]">
                    <PenLine className="size-2.5" aria-hidden="true" />
                    Signed by recipient
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs sm:grid-cols-3">
                <DetailRow label="Captured" value="on schedule" />
                <DetailRow
                  label="Delivered by"
                  value={driver?.name ?? "-"}
                />
                <DetailRow label="Drop note" value="Left with recipient" />
              </dl>
            </section>
          ) : null}

          {/* Exception record placeholder — shown for failed status */}
          {isFailed ? (
            <section
              className="rounded-xl border border-[var(--status-failed-text)]/40 bg-[var(--status-failed-bg)]/40 p-5"
              aria-labelledby="exception-heading"
            >
              <h2
                id="exception-heading"
                className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--status-failed-text)]"
              >
                <FileText className="size-4" aria-hidden="true" />
                Exception record
              </h2>
              <div className="space-y-2 text-sm">
                <DetailRow label="Reason" value="Customer not home" />
                <DetailRow label="Next action" value="Rescheduled for tomorrow" />
                <DetailRow label="Logged by" value={driver?.name ?? "-"} />
              </div>
            </section>
          ) : null}

          {/* Full event log */}
          <section
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            aria-labelledby="events-heading"
          >
            <h2
              id="events-heading"
              className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
            >
              <Clock className="size-4" aria-hidden="true" />
              Event log · {shipment.events.length}
            </h2>
            <ol className="space-y-3">
              {[...shipment.events].reverse().map((event, i) => (
                <li
                  key={i}
                  className="grid grid-cols-[auto_auto_1fr] gap-3 border-b border-[var(--border-subtle)] pb-3 last:border-0 last:pb-0"
                >
                  <span className="font-mono text-xs text-[var(--text-tertiary)]">
                    {new Date(event.timestamp).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "UTC",
                    })}
                  </span>
                  <Badge variant="blue" className="text-[10px]">
                    {event.status.replace(/-/g, " ")}
                  </Badge>
                  <div>
                    <p className="text-sm text-[var(--text-primary)]">
                      {event.note}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">
                      {event.location}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* ── Right rail: operational context ─────────────────────── */}
        <aside className="space-y-5">
          {/* Driver + vehicle */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="mb-3 text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              Assignment
            </p>
            {driver ? (
              <div className="flex items-start gap-3">
                <Avatar>{driver.initials}</Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[var(--text-primary)]">
                    {driver.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                    Rating {driver.rating.toFixed(1)} ·{" "}
                    {driver.deliveriesToday} today
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <a
                      href={`tel:${driver.phone}`}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-default)] px-2 py-1.5 min-h-[24px] text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Phone className="size-2.5" aria-hidden="true" />
                      Call
                    </a>
                    {/* DEMO — wire to your messaging integration */}
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-default)] px-2 py-1.5 min-h-[24px] text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Mail className="size-2.5" aria-hidden="true" />
                      Message
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-tertiary)]">
                <User
                  className="mr-1 inline size-3"
                  aria-hidden="true"
                />
                Not yet assigned
              </p>
            )}
            {vehicle ? (
              <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                <Truck
                  className="size-3.5 text-[var(--text-tertiary)]"
                  aria-hidden="true"
                />
                <span className="font-mono text-[var(--text-primary)]">
                  {vehicle.identifier}
                </span>
                <span className="capitalize text-[var(--text-secondary)]">
                  · {vehicle.type}
                </span>
              </div>
            ) : null}
            {!isDelivered && !isFailed ? (
              <Link
                href={`/driver-portal/pod/${shipment.trackingId}/`}
                className="mt-4 flex h-10 items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
              >
                <Camera className="size-3.5" aria-hidden="true" />
                Open POD capture
              </Link>
            ) : null}
          </section>

          {/* Financials */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="mb-3 text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              Shipment
            </p>
            <dl className="space-y-2.5 text-sm">
              <DetailRow label="Weight" value={`${shipment.weightKg} kg`} />
              <DetailRow label="Distance" value={`${distanceKm} km`} />
              <DetailRow
                label="Est. cost"
                value={`£${costGBP}`}
              />
              <DetailRow
                label="ETA"
                value={formatDate(shipment.estimatedDelivery)}
              />
              <DetailRow label="Carrier" value={shipment.carrierId} mono />
            </dl>
          </section>

          {/* Route link */}
          {route ? (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <p className="mb-2 text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                On route
              </p>
              <Link
                href="/app/routes/"
                className="flex items-center justify-between gap-2 rounded-md bg-[var(--bg-base)] px-3 py-2 hover:bg-[var(--bg-elevated)]"
              >
                <span className="flex items-center gap-2 text-sm text-[var(--text-primary)]">
                  <Package
                    className="size-3.5 text-[var(--accent-text)]"
                    aria-hidden="true"
                  />
                  {route.name}
                </span>
                <Badge variant="blue" className="text-[10px]">
                  {route.progressPercent}%
                </Badge>
              </Link>
              <p className="mt-2 text-[10px] text-[var(--text-tertiary)]">
                {route.stops.length} stops · {route.totalDistanceKm} km total
              </p>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-xs text-[var(--text-tertiary)]">{label}</dt>
      <dd
        className={`text-right text-[var(--text-primary)] ${mono ? "font-mono text-xs" : "text-sm"}`}
      >
        {value}
      </dd>
    </div>
  );
}
