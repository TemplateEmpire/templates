"use client";

import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { CheckCircle2, AlertTriangle } from "lucide-react";

/* DEMO_CONTENT: sample services and uptime. Connect this page to your status
 * provider before launch. */
const SERVICES = [
  { name: "Web Application", status: "operational" as const, uptime: "99.99%" },
  { name: "API Gateway", status: "operational" as const, uptime: "99.98%" },
  { name: "Card Issuance", status: "operational" as const, uptime: "99.97%" },
  { name: "Transaction Processing", status: "operational" as const, uptime: "99.99%" },
  { name: "Receipt OCR", status: "operational" as const, uptime: "99.95%" },
  { name: "Webhooks", status: "operational" as const, uptime: "99.98%" },
  { name: "Accounting Sync", status: "operational" as const, uptime: "99.96%" },
  { name: "ERP Sync", status: "operational" as const, uptime: "99.94%" },
  { name: "Bank Linking", status: "operational" as const, uptime: "99.97%" },
];

const INCIDENTS: Array<{
  date: string;
  title: string;
  status: string;
  body: string;
}> = [
];

function StatusDot({ status }: { status: "operational" | "degraded" }) {
  if (status === "operational") {
    return <CheckCircle2 className="h-4 w-4 text-[var(--credit)]" />;
  }
  return <AlertTriangle className="h-4 w-4 text-[var(--warning)]" />;
}

export default function StatusPage() {
  // Read the timestamp post-mount only. Reading new Date() directly in JSX
  // produces a build-time-frozen value in static export, which then mismatches
  // the client value on hydration (visible warning + stale "Last checked").
  const [lastChecked, setLastChecked] = useState<string>("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: read clock once post-mount to avoid SSR/CSR hydration mismatch
    setLastChecked(new Date().toLocaleTimeString("en-US"));
  }, []);

  const hasDegraded = SERVICES.some((s) => s.status !== "operational");

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero — bg matches the icon semantics (warning/credit) so a
            degraded state doesn't show a green/credit badge behind a
            warning icon. */}
        <section className="border-b border-border py-16 text-center">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
              hasDegraded
                ? "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)]"
                : "bg-[color-mix(in_srgb,var(--credit)_15%,transparent)]"
            }`}
          >
            {hasDegraded ? (
              <AlertTriangle className="h-8 w-8 text-[var(--warning)]" />
            ) : (
              <CheckCircle2 className="h-8 w-8 text-[var(--credit)]" />
            )}
          </div>
          <h1 className="text-4xl font-bold text-foreground">System Status</h1>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
            {hasDegraded ? "Some services are currently degraded." : "All core systems operational."}
            {lastChecked ? ` Last checked: ${lastChecked}.` : ""}
          </p>
          <p
            className="mx-auto mt-3 max-w-lg text-xs text-muted-foreground/80"
            data-demo-marker="status-placeholder"
          >
            Demo template: connect this page to your real status provider before publishing.
          </p>
        </section>

        {/* Service grid */}
        <section className="py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 text-lg font-bold text-foreground">Services</h2>
            <div className="space-y-2">
              {SERVICES.map((svc) => (
                <div key={svc.name} className="flex items-center justify-between rounded-lg border border-border bg-card px-5 py-3">
                  <div className="flex items-center gap-3">
                    <StatusDot status={svc.status} />
                    <span className="text-sm font-medium text-foreground">{svc.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="num text-xs text-muted-foreground">{svc.uptime} uptime</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      svc.status === "operational"
                        ? "bg-[color-mix(in_srgb,var(--credit)_15%,transparent)] text-[var(--credit)]"
                        : "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-[var(--warning)]"
                    }`}>
                      {svc.status === "operational" ? "Operational" : "Degraded"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recent incidents */}
        <section className="border-t border-border bg-secondary/30 py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-8 text-lg font-bold text-foreground">Recent incidents</h2>
            {INCIDENTS.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No incidents to show. The figures on this page are sample data.
              </p>
            ) : (
              <div className="space-y-6">
                {INCIDENTS.map((inc) => (
                  <div key={inc.title} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h3 className="text-sm font-semibold text-foreground">{inc.title}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        inc.status === "Resolved" || inc.status === "Completed"
                          ? "bg-[color-mix(in_srgb,var(--credit)_15%,transparent)] text-[var(--credit)]"
                          : "bg-[color-mix(in_srgb,var(--warning)_15%,transparent)] text-[var(--warning)]"
                      }`}>
                        {inc.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{inc.date}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{inc.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
