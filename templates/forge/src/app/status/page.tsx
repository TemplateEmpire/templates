"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle, AlertTriangle, XCircle, Clock } from "lucide-react";
import { MotionDiv, MotionSection, useMotionSafe } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { motion } from "motion/react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

/* DEMO_CONTENT */

type ServiceStatus = "operational" | "degraded" | "outage";
type IncidentSeverity = "critical" | "major" | "minor";

interface Service {
  name: string;
  status: ServiceStatus;
  uptime: number;
  uptimeBars: number[];
}

interface Incident {
  date: string;
  title: string;
  description: string;
  status: "resolved";
  severity: IncidentSeverity;
  duration: string;
}

/* DEMO_CONTENT */
const SERVICES: Service[] = [
  {
    name: "API Gateway",
    status: "operational",
    uptime: 99.99,
    uptimeBars: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    name: "Webhook Delivery",
    status: "operational",
    uptime: 99.97,
    uptimeBars: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    name: "Dashboard",
    status: "operational",
    uptime: 100,
    uptimeBars: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    name: "Authentication",
    status: "operational",
    uptime: 99.99,
    uptimeBars: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    name: "Edge Network",
    status: "operational",
    uptime: 99.98,
    uptimeBars: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
];

const INCIDENTS: Incident[] = [
  {
    date: "Jan 8, 2025",
    title: "Webhook delivery delays",
    description: "Some webhook deliveries experienced up to 30s delay. Root cause: connection pool exhaustion during traffic spike.",
    status: "resolved" as const,
    severity: "minor",
    duration: "23 min",
  },
  {
    date: "Dec 19, 2024",
    title: "Edge network latency increase",
    description: "P99 latency increased to 120ms in EU-West region. Resolved by failing over to backup region.",
    status: "resolved" as const,
    severity: "minor",
    duration: "41 min",
  },
];

const SEVERITY_STYLES: Record<IncidentSeverity, string> = {
  critical: "border border-[var(--status-error)]/25 bg-[var(--status-error)]/10 text-[var(--status-error)]",
  major: "border border-[var(--status-warning)]/25 bg-[var(--status-warning)]/10 text-[var(--status-warning)]",
  minor: "border border-[var(--brand-accent)]/25 bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]",
};

const SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  critical: "Critical",
  major: "Major",
  minor: "Minor",
};

function getBarColor(value: number): string {
  if (value === 1) return "bg-[var(--status-success)]";
  if (value === 0.5) return "bg-[var(--status-warning)]";
  return "bg-[var(--status-error)]";
}

function StatusIcon({ status }: Readonly<{ status: ServiceStatus }>) {
  switch (status) {
    case "operational":
      return <CheckCircle className="h-4 w-4 text-[var(--status-success)]" />;
    case "degraded":
      return <AlertTriangle className="h-4 w-4 text-[var(--status-warning)]" />;
    case "outage":
      return <XCircle className="h-4 w-4 text-[var(--status-error)]" />;
  }
}

function UptimeBars({ bars }: Readonly<{ bars: number[] }>) {
  const motionSafe = useMotionSafe();
  const barsWithId = bars.map((value, idx) => ({ id: `bar-${idx}`, value }));

  return (
    <div className="flex gap-[2px]">
      {barsWithId.map((bar) => (
        <motion.div
          key={bar.id}
          initial={motionSafe ? { scaleY: 0, opacity: 0 } : false}
          whileInView={motionSafe ? { scaleY: 1, opacity: 1 } : undefined}
          viewport={{ once: true }}
          transition={{
            delay: barsWithId.indexOf(bar) * 0.03,
            duration: 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformOrigin: "bottom" }}
          className={`h-6 w-1.5 rounded-sm ${getBarColor(bar.value)}`}
        />
      ))}
    </div>
  );
}

/* Client-only "current timestamp" via useSyncExternalStore. The server
   render returns null (no timestamp in HTML). After hydration, React
   reads the real Date from the client snapshot and triggers the update.
   This avoids the hydration mismatch that `suppressHydrationWarning`
   was previously papering over, and uses the user's browser locale
   instead of hardcoded en-US. */
function subscribeNoop(): () => void {
  return () => {};
}
function getLastUpdatedClient(): string {
  return new Date().toLocaleString(undefined, {
    dateStyle: "long",
    timeStyle: "short",
  });
}
function getLastUpdatedServer(): string | null {
  return null;
}

export default function StatusPage() {
  const lastUpdated = useSyncExternalStore(subscribeNoop, getLastUpdatedClient, getLastUpdatedServer);

  return (
    <>
      <SiteHeader />

      <main id="main-content" className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
        <div
          role="note"
          className="mb-8 rounded-lg border border-[var(--status-warning)]/30 bg-[var(--accent-amber-muted)] px-4 py-3 text-sm text-[var(--accent-amber)]"
        >
          <strong>Status overview.</strong> API Gateway, webhook delivery, dashboard, authentication, and edge network are operational
          across the current 30-day window.
        </div>
        <MotionSection variants={smoothStagger} initial="hidden" animate="visible">
          {/* Header */}
          <MotionDiv variants={smoothFadeUp}>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 text-[var(--status-success)]" />
              <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">All systems operational</h1>
            </div>
            <p className="mt-2 text-sm text-[var(--text-tertiary)]">Last updated: {lastUpdated ?? "-"}</p>
          </MotionDiv>

          {/* Services */}
          <div className="mt-12 space-y-3">
            {SERVICES.map((service) => (
              <MotionDiv
                key={service.name}
                variants={smoothFadeUp}
                className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <StatusIcon status={service.status} />
                    <span className="text-sm font-medium text-[var(--text-primary)]">{service.name}</span>
                  </div>
                  <span className="tabular-nums text-sm text-[var(--text-tertiary)]">{service.uptime.toFixed(2)}% uptime</span>
                </div>
                <div className="mt-3">
                  <UptimeBars bars={service.uptimeBars} />
                  <div className="mt-1 flex justify-between text-[10px] text-[var(--text-tertiary)]">
                    <span>30 days ago</span>
                    <span>Today</span>
                  </div>
                </div>
              </MotionDiv>
            ))}
          </div>

          {/* Incidents */}
          <MotionDiv variants={smoothFadeUp} className="mt-16">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Past incidents</h2>
            <div className="mt-4 space-y-4">
              {INCIDENTS.map((incident) => (
                <div key={incident.date} className="border-l-2 border-[var(--border-primary)] pl-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-[var(--text-tertiary)]">{incident.date}</span>
                    <span className="rounded-full bg-[var(--status-success)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--status-success)]">
                      {incident.status}
                    </span>
                    <span
                      aria-label={`Incident severity: ${SEVERITY_LABELS[incident.severity]}`}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${SEVERITY_STYLES[incident.severity]}`}
                    >
                      {SEVERITY_LABELS[incident.severity]}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-medium text-[var(--text-primary)]">{incident.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-tertiary)]">{incident.description}</p>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
                    <Clock className="h-3 w-3" />
                    <span>Resolved in {incident.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </MotionDiv>
        </MotionSection>
      </main>

      <SiteFooter />
    </>
  );
}
