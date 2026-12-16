import type { Metadata } from "next";
import Link from "next/link";
import { Package, Navigation2, MapPin, Clock, Users, Bell, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Last-Mile Delivery Solutions",
  description: `${SITE.name} for last-mile delivery. Route optimisation, proof of delivery, driver apps, and customer tracking pages.`,
  alternates: { canonical: "/solutions/delivery/" },
};

const FEATURES = [
  { icon: Navigation2, title: "Multi-Stop Routing", description: "Optimise routes with 50+ stops. Time-window constraints, traffic-aware re-routing, and automatic sequence optimisation." },
  { icon: MapPin, title: "Proof of Delivery", description: "Signature capture, photo proof, and barcode scanning. Every delivery is geofenced, timestamped, and audit-ready." },
  { icon: Clock, title: "ETA Notifications", description: "Automated SMS and email notifications with live ETA countdown. Customers see exactly when their delivery arrives." },
  { icon: Users, title: "Driver App", description: "Mobile-first driver experience. Auto-loads today's route, one-tap navigation, and zero-typing POD capture." },
  { icon: Package, title: "Delivery Tracking", description: "Real-time delivery status from dispatch to doorstep. Public tracking page with your branding." },
  { icon: Bell, title: "Failed Delivery Alerts", description: "Instant alerts when deliveries fail. Auto-reschedule, capture failure reason, and notify the customer." },
];

export default function DeliverySolutionPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <Badge variant="blue" className="inline-flex mb-4">Last-Mile Delivery</Badge>
            <h1 className="font-bold text-balance text-[var(--text-primary)] mb-5" style={{ fontSize: "var(--fs-5xl)" }}>
              Last-mile delivery,{" "}
              <span className="text-[var(--accent-text)]">perfected</span>
            </h1>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto text-pretty" style={{ fontSize: "var(--fs-lg)" }}>
              From route optimisation to proof of delivery. Every tool your delivery team needs to hit every time window, every day.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="size-10 rounded-lg bg-[var(--accent-subtle)] flex items-center justify-center mb-4">
                  <feat.icon className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-2">{feat.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>

          {/* DEMO_CONTENT — Placeholder ROI metrics. Replace with real,
              substantiated figures before publishing; unverified
              customer-outcome claims are a misrepresentation risk. */}
          <div className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-subtle)] p-8 text-center mb-16">
            <h2 className="font-bold text-[var(--text-primary)] mb-6" style={{ fontSize: "var(--fs-2xl)" }}>
              Illustrative results for delivery teams
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[
                { value: "98%", label: "On-time rate" },
                { value: "40%", label: "Faster dispatch" },
                { value: "30%", label: "Cost reduction" },
                { value: "4.8/5", label: "Customer rating" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-3xl)" }}>{s.value}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center">
            <Button size="lg" asChild>
              <Link href="/register/">Start free <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </Button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
