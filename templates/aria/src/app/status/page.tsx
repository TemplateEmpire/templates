/* DEMO_CONTENT */
/*
 * This page contains sample status content for demonstration purposes.
 * Replace every service, incident, metric, and contact before publishing.
 */
import type { Metadata } from "next";
import { CheckCircle2, AlertCircle, Clock, Activity } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Status",
  description: `Real-time service status, uptime, and incident history for ${SITE_CONFIG.name}.`,
};

type StatusLevel = "operational" | "degraded" | "outage" | "maintenance";

interface ServiceStatus {
  name: string;
  status: StatusLevel;
  uptime: string;
  latency: string;
}

const STATUS_CONFIG: Record<StatusLevel, { label: string; color: string; icon: typeof CheckCircle2 }> = {
  operational: { label: "Operational", color: "text-[var(--severity-success)]", icon: CheckCircle2 },
  degraded: { label: "Degraded performance", color: "text-[var(--severity-warning)]", icon: AlertCircle },
  outage: { label: "Major outage", color: "text-[var(--severity-error)]", icon: AlertCircle },
  maintenance: { label: "Scheduled maintenance", color: "text-[var(--severity-info)]", icon: Clock },
};

const SEVERITY_STYLES = {
  critical: { label: "Critical", className: "bg-[var(--severity-error)]/10 text-[var(--severity-error)]" },
  major: { label: "Major", className: "bg-[var(--severity-warning)]/10 text-[var(--severity-warning)]" },
  minor: { label: "Minor", className: "bg-[var(--severity-info)]/10 text-[var(--severity-info)]" },
} as const;

const SERVICES: ServiceStatus[] = [
  { name: "API - Chat Completions", status: "operational", uptime: "99.99%", latency: "142ms" },
  { name: "API - File Uploads & RAG", status: "operational", uptime: "99.97%", latency: "211ms" },
  { name: "Dashboard Web App", status: "operational", uptime: "100%", latency: "98ms" },
  { name: "Authentication Service", status: "operational", uptime: "100%", latency: "61ms" },
  { name: "Webhooks & Integrations", status: "operational", uptime: "99.96%", latency: "186ms" },
  { name: `Model Inference (${SITE_CONFIG.slug}-pro)`, status: "operational", uptime: "99.98%", latency: "1.2s" },
  { name: `Model Inference (${SITE_CONFIG.slug}-fast)`, status: "operational", uptime: "99.99%", latency: "0.4s" },
  { name: "Billing & Subscriptions", status: "operational", uptime: "100%", latency: "112ms" },
];

const RECENT_INCIDENTS = [
  {
    date: "May 2, 2026",
    title: `Elevated latency on ${SITE_CONFIG.slug}-pro inference`,
    duration: "47 minutes",
    severity: "minor" as const,
    detail: "A regional model provider experienced degraded throughput affecting roughly 12% of inference requests. Failover to the secondary region completed; no requests were dropped.",
  },
  {
    date: "April 18, 2026",
    title: "Delayed file indexing for RAG documents",
    duration: "31 minutes",
    severity: "minor" as const,
    detail: "A queue backlog delayed document embeddings for newly uploaded knowledge-base files. Existing indexed documents and chat requests continued to work normally.",
  },
];

export default function StatusPage() {
  const allOperational = SERVICES.every((s) => s.status === "operational");

  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            System Status
          </p>
          <div className="mb-4 flex items-center justify-center gap-2">
            <Activity className="h-5 w-5 text-[var(--severity-success)]" />
            <h1 className="font-display text-4xl font-normal tracking-tight md:text-5xl">
              {allOperational ? "All systems operational" : "Service disruption"}
            </h1>
          </div>
          <p className="mx-auto max-w-xl text-sm text-(--text-secondary)">
            Current availability, latency, and recent incident history for the {SITE_CONFIG.name} platform.
          </p>
          <p className="mt-3 text-sm text-(--text-tertiary)" suppressHydrationWarning>
            Page built: {new Date().toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" })}
          </p>
        </div>
      </section>

      <section className="px-6 pb-12">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-(--glass-8) bg-(--bg-surface)">
          {SERVICES.map((service) => {
            const cfg = STATUS_CONFIG[service.status];
            const StatusIcon = cfg.icon;
            return (
              <div
                key={service.name}
                className="flex items-center justify-between border-b border-(--glass-5) px-5 py-4 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <StatusIcon className={`h-4 w-4 shrink-0 ${cfg.color}`} />
                  <span className="text-sm text-(--text-primary)">{service.name}</span>
                </div>
                <div className="flex items-center gap-6 text-xs text-(--text-tertiary)">
                  <span className="hidden sm:block">{service.uptime}</span>
                  <span className="hidden sm:block">{service.latency}</span>
                  <span className={`font-medium ${cfg.color}`}>{cfg.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 font-display text-xl font-normal tracking-tight">
            Recent incidents
          </h2>
          <div className="space-y-3">
            {RECENT_INCIDENTS.map((inc) => (
              <div
                key={inc.title}
                className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-5"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--severity-success)]" />
                  <span className="text-sm font-semibold text-(--text-primary)">{inc.title}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${SEVERITY_STYLES[inc.severity].className}`}>
                    {SEVERITY_STYLES[inc.severity].label}
                  </span>
                  <span className="ml-auto flex items-center gap-1.5 text-xs text-(--text-tertiary)">
                    <Clock className="h-3 w-3" />
                    {inc.duration}
                  </span>
                </div>
                <p className="mb-1.5 text-xs text-(--text-tertiary)">{inc.date}</p>
                <p className="text-sm leading-relaxed text-(--text-secondary)">{inc.detail}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-(--text-tertiary)">
            Status contact:{" "}
            <a href={`mailto:${SITE_CONFIG.contact.status}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.status}</a>
          </p>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
