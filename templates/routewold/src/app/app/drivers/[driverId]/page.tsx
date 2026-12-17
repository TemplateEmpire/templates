import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  Star,
  Truck,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Gauge,
  Leaf,
  Package,
  Shield,
  Pause,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { DRIVERS, VEHICLES, ROUTES } from "@/lib/mock-data";
import { SafetyRadar } from "./safety-radar";

/*
 * Driver detail + scorecard.
 *
 * 5-axis safety radar (Speed / Fuel / POD / Cornering / Idling), week-over-week
 * stat tiles, and a safety-event timeline.
 *
 * Every metric is computed deterministically from the Driver's id + rating, so
 * the same driver always shows the same scorecard. Developers wiring to a
 * telematics provider (Samsara, Geotab, Motive) can drop the `buildScorecard`
 * helper and fetch real values.
 */

export function generateStaticParams() {
  return DRIVERS.map((d) => ({ driverId: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ driverId: string }>;
}): Promise<Metadata> {
  const { driverId } = await params;
  const driver = DRIVERS.find((d) => d.id === driverId);
  if (!driver) return { title: "Driver" };
  return {
    title: `${driver.name} · Driver scorecard`,
    description: `Safety, performance and route history for ${driver.name}.`,
  };
}

type MetricKey = "speed" | "fuel" | "pod" | "cornering" | "idling";

interface Scorecard {
  speed: number;       // 0–100, higher = better speed compliance
  fuel: number;        // fuel efficiency
  pod: number;         // % on-time POD completions
  cornering: number;   // harsh cornering score (inverted — higher = smoother)
  idling: number;      // % time not idle vs driving
  weeklyScore: number; // composite
  weeklyTrend: number; // vs previous week, pct points
  deliveriesWeek: number;
  distanceWeekKm: number;
  safetyEvents: SafetyEvent[];
}

interface SafetyEvent {
  id: string;
  type: "harsh-brake" | "speeding" | "rapid-accel" | "sharp-turn" | "phone-use" | "rest-taken" | "compliment";
  severity: "info" | "warning" | "critical";
  label: string;
  detail: string;
  timestamp: string;
  location: string;
}

function buildScorecard(driverId: string, rating: number): Scorecard {
  // Stable hash of id → metric shape.
  let h = 0;
  for (let i = 0; i < driverId.length; i++) h = (h * 37 + driverId.charCodeAt(i)) | 0;
  const frac = (n: number) => ((Math.abs(h * (n + 1)) % 23) / 23) * 100;
  const base = Math.round(rating * 20); // 4.9 → 98
  const clamp = (x: number) => Math.max(50, Math.min(100, Math.round(x)));

  const scorecard: Scorecard = {
    speed: clamp(base + (frac(1) - 50) / 4),
    fuel: clamp(base - 8 + (frac(2) - 50) / 3),
    pod: clamp(base + 2 + (frac(3) - 50) / 5),
    cornering: clamp(base - 4 + (frac(4) - 50) / 3),
    idling: clamp(base - 10 + (frac(5) - 50) / 2),
    weeklyScore: 0,
    weeklyTrend: Math.round(((frac(6) - 50) / 25) * 10) / 10,
    deliveriesWeek: Math.round(40 + frac(7)),
    distanceWeekKm: Math.round(800 + frac(8) * 6),
    safetyEvents: [],
  };

  scorecard.weeklyScore = Math.round(
    (scorecard.speed +
      scorecard.fuel +
      scorecard.pod +
      scorecard.cornering +
      scorecard.idling) /
      5,
  );

  // Seed 5 safety events deterministically.
  const library: SafetyEvent[] = [
    {
      id: "e1",
      type: "harsh-brake",
      severity: "warning",
      label: "Harsh braking",
      detail: "Decel 1.1g on A406 slip road, 14:22",
      timestamp: "2026-04-20T14:22:00Z",
      location: "A406 N, Hanger Lane",
    },
    {
      id: "e2",
      type: "rest-taken",
      severity: "info",
      label: "Compliance break taken",
      detail: "45-min rest recorded after 4h 30m driving",
      timestamp: "2026-04-20T12:05:00Z",
      location: "Heston Services, M4",
    },
    {
      id: "e3",
      type: "speeding",
      severity: "critical",
      label: "Speed limit exceeded",
      detail: "Peak 78 mph in 60 zone (M11 J8)",
      timestamp: "2026-04-19T16:48:00Z",
      location: "M11, J8 northbound",
    },
    {
      id: "e4",
      type: "compliment",
      severity: "info",
      label: "Customer compliment",
      detail: "5★ review with note: \"Great driver, very careful\"",
      timestamp: "2026-04-19T11:14:00Z",
      location: "Delivery @ Hackney Road",
    },
    {
      id: "e5",
      type: "rapid-accel",
      severity: "warning",
      label: "Rapid acceleration",
      detail: "Accel 0.9g from stationary, 11:02",
      timestamp: "2026-04-18T11:02:00Z",
      location: "Stratford High Street",
    },
    {
      id: "e6",
      type: "sharp-turn",
      severity: "warning",
      label: "Sharp cornering",
      detail: "Lateral 0.8g on roundabout exit",
      timestamp: "2026-04-18T09:16:00Z",
      location: "A13 / Canning Town",
    },
  ];
  const count = 3 + (h & 0x03);
  scorecard.safetyEvents = library.slice(0, count);
  return scorecard;
}

export default async function DriverDetailPage({
  params,
}: {
  params: Promise<{ driverId: string }>;
}) {
  const { driverId } = await params;
  const driver = DRIVERS.find((d) => d.id === driverId);
  if (!driver) notFound();

  const route = driver.activeRouteId
    ? ROUTES.find((r) => r.id === driver.activeRouteId) ?? null
    : null;
  const vehicle =
    VEHICLES.find((v) => v.driverId === driver.id) ?? null;
  const scorecard = buildScorecard(driver.id, driver.rating);

  const grade = gradeOf(scorecard.weeklyScore);

  return (
    <div className="space-y-5">
      <Link
        href="/app/drivers/"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-3" aria-hidden="true" />
        All drivers
      </Link>

      {/* Header card */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start gap-4">
          <Avatar size="lg">{driver.initials}</Avatar>
          <div className="flex-1 min-w-0">
            <h1
              className="font-bold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-2xl)" }}
            >
              {driver.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
              <span className="flex items-center gap-1">
                <Star
                  className="size-3.5 fill-[var(--accent)] text-[var(--accent-text)]"
                  aria-hidden="true"
                />
                {driver.rating.toFixed(1)}
              </span>
              {vehicle ? (
                <span className="flex items-center gap-1">
                  <Truck className="size-3.5" aria-hidden="true" />
                  {vehicle.identifier}
                </span>
              ) : null}
              <span className="font-mono text-xs text-[var(--text-tertiary)]">
                {driver.phone}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {route ? (
                <Badge variant="blue">Active · {route.name}</Badge>
              ) : (
                <Badge variant="default">Available</Badge>
              )}
              <Badge variant="default">
                {driver.deliveriesToday} deliveries today
              </Badge>
            </div>
          </div>

          {/* Grade card */}
          <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-3">
            <div
              className={`flex size-12 items-center justify-center rounded-full border-2 font-bold ${grade.classes}`}
              style={{ fontSize: "var(--fs-lg)" }}
              aria-label={`Grade ${grade.letter}`}
            >
              {grade.letter}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                Weekly score
              </p>
              <p className="text-lg font-bold text-[var(--text-primary)]">
                {scorecard.weeklyScore}
                <span className="text-sm font-normal text-[var(--text-tertiary)]">
                  /100
                </span>
              </p>
              <p
                className={`mt-0.5 flex items-center gap-1 text-[10px] ${scorecard.weeklyTrend >= 0 ? "text-[var(--accent-text)]" : "text-[var(--status-failed-text)]"}`}
              >
                <TrendingUp
                  className={`size-2.5 ${scorecard.weeklyTrend < 0 ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
                {scorecard.weeklyTrend > 0 ? "+" : ""}
                {scorecard.weeklyTrend} vs last week
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_380px]">
        {/* Safety radar */}
        <section
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
          aria-labelledby="radar-heading"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="radar-heading"
              className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
            >
              <Shield
                className="size-4 text-[var(--accent-text)]"
                aria-hidden="true"
              />
              Safety scorecard: week
            </h2>
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
              5 metrics
            </span>
          </div>
          <SafetyRadar metrics={scorecard} />
          <div className="mt-4 grid grid-cols-5 gap-2 border-t border-[var(--border-subtle)] pt-4">
            {(
              [
                {
                  key: "speed",
                  label: "Speed",
                  icon: <Gauge className="size-3" aria-hidden="true" />,
                },
                {
                  key: "fuel",
                  label: "Fuel",
                  icon: <Leaf className="size-3" aria-hidden="true" />,
                },
                {
                  key: "pod",
                  label: "POD",
                  icon: <Package className="size-3" aria-hidden="true" />,
                },
                {
                  key: "cornering",
                  label: "Cornering",
                  icon: <TrendingUp className="size-3" aria-hidden="true" />,
                },
                {
                  key: "idling",
                  label: "Idling",
                  icon: <Pause className="size-3" aria-hidden="true" />,
                },
              ] as const
            ).map((m) => (
              <div key={m.key} className="text-center">
                <p className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                  {m.icon}
                  {m.label}
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {scorecard[m.key as MetricKey]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Weekly summary + context */}
        <aside className="space-y-4">
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="mb-3 text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              This week
            </p>
            <dl className="space-y-3 text-sm">
              <Row
                label="Deliveries"
                value={`${scorecard.deliveriesWeek}`}
              />
              <Row
                label="Distance"
                value={`${scorecard.distanceWeekKm.toLocaleString("en-US")} km`}
              />
              <Row label="On-time POD" value={`${scorecard.pod}%`} />
              <Row
                label="Avg stops / day"
                value={`${Math.round(scorecard.deliveriesWeek / 5)}`}
              />
              <Row
                label="Safety events"
                value={`${scorecard.safetyEvents.length}`}
              />
            </dl>
          </section>
          {route ? (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <p className="mb-2 text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                On route now
              </p>
              <p className="font-medium text-[var(--text-primary)]">
                {route.name}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>{route.stops.length} stops</span>
                <span>{route.totalDistanceKm} km</span>
                <Badge variant="blue" className="text-[10px]">
                  {route.progressPercent}% done
                </Badge>
              </div>
            </section>
          ) : null}
        </aside>
      </div>

      {/* Safety event timeline */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
        aria-labelledby="events-heading"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="events-heading"
            className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
          >
            <AlertTriangle className="size-4" aria-hidden="true" />
            Recent events
          </h2>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
            Last 7 days
          </span>
        </div>
        <ol className="space-y-3">
          {scorecard.safetyEvents.map((event) => {
            const tone =
              event.severity === "critical"
                ? "border-l-[var(--status-failed-text)]"
                : event.severity === "warning"
                  ? "border-l-[var(--alert-warning)]"
                  : "border-l-[var(--accent)]";
            const Icon =
              event.type === "compliment"
                ? CheckCircle2
                : event.type === "rest-taken"
                  ? Pause
                  : AlertTriangle;
            return (
              <li
                key={event.id}
                className={`flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] border-l-4 ${tone} bg-[var(--bg-base)] px-4 py-3`}
              >
                <Icon
                  className={`mt-0.5 size-4 shrink-0 ${
                    event.severity === "critical"
                      ? "text-[var(--status-failed-text)]"
                      : event.severity === "warning"
                        ? "text-[var(--status-delayed-text)]"
                        : "text-[var(--accent-text)]"
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {event.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {event.detail}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--text-tertiary)]">
                    {new Date(event.timestamp).toLocaleString("en-GB", {
                      weekday: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "UTC",
                    })}{" "}
                    · {event.location}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Contact row */}
      <div className="flex flex-wrap gap-2">
        <a
          href={`tel:${driver.phone}`}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <Phone className="size-3.5" aria-hidden="true" />
          Call driver
        </a>
      </div>
    </div>
  );
}

function gradeOf(score: number): {
  letter: string;
  classes: string;
} {
  if (score >= 90)
    return {
      letter: "A",
      classes:
        "border-[var(--accent)] text-[var(--accent-text)] bg-[var(--accent-subtle)]",
    };
  if (score >= 80)
    return {
      letter: "B",
      classes:
        "border-[var(--alert-warning)] text-[var(--status-delayed-text)] bg-[var(--status-delayed-bg)]",
    };
  if (score >= 70)
    return {
      letter: "C",
      classes:
        "border-[var(--border-default)] text-[var(--text-secondary)] bg-[var(--bg-base)]",
    };
  return {
    letter: "D",
    classes:
      "border-[var(--status-failed-text)] text-[var(--status-failed-text)] bg-[var(--status-failed-bg)]",
  };
}

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-xs text-[var(--text-tertiary)]">{label}</dt>
      <dd className="text-right font-medium text-[var(--text-primary)]">
        {value}
      </dd>
    </div>
  );
}
