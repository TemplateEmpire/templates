import type { Metadata } from "next";
import Link from "next/link";
import { Truck, Navigation2, Fuel, Wrench, ShieldCheck, BarChart3, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trucking Solutions",
  description: "Fleet management built for long-haul and regional trucking. Route optimisation, compliance tracking, and fuel management.",
  alternates: { canonical: "/solutions/trucking/" },
};

const FEATURES = [
  { icon: Navigation2, title: "Long-haul Route Planning", description: "Multi-day route optimisation with HGV restrictions, weight limits, and rest-stop scheduling built in." },
  { icon: Fuel, title: "Fuel Cost Management", description: "Per-vehicle fuel logging with cost-per-km analysis. Identify inefficient routes and driving patterns." },
  { icon: Wrench, title: "Preventive Maintenance", description: "Odometer-based service scheduling so trucks never miss an interval. Full cost tracking per vehicle." },
  { icon: ShieldCheck, title: "Tachograph Compliance", description: "Automatic driving-time monitoring with EU/UK rules. Real-time warnings before drivers breach limits." },
  { icon: Truck, title: "Fleet Visibility", description: "See every truck in real time. Status badges, route progress, and ETA countdowns on a single screen." },
  { icon: BarChart3, title: "Performance Analytics", description: "On-time delivery rates, idle time analysis, and driver performance scorecards. Export reports in one click." },
];

export default function TruckingSolutionPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <Badge variant="blue" className="inline-flex mb-4">Trucking</Badge>
            <h1 className="font-bold text-balance text-[var(--text-primary)] mb-5" style={{ fontSize: "var(--fs-5xl)" }}>
              Built for{" "}
              <span className="text-[var(--accent-text)]">trucking fleets</span>
            </h1>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto text-pretty" style={{ fontSize: "var(--fs-lg)" }}>
              Long-haul and regional trucking operations need route planning, compliance tracking, and fuel management in one place. {SITE.name} delivers all three.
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

          {/* Results — DEMO_CONTENT. Placeholder marketing metrics.
              Replace with figures you can substantiate before publishing.
              Publishing unverified customer-outcome numbers is a
              misrepresentation risk. */}
          <div className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-subtle)] p-8 text-center mb-16">
            <h2 className="font-bold text-[var(--text-primary)] mb-6" style={{ fontSize: "var(--fs-2xl)" }}>
              Illustrative results for trucking fleets
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[
                { value: "23%", label: "Less drive time" },
                { value: "31%", label: "Fewer late deliveries" },
                { value: "18%", label: "Lower fuel costs" },
                { value: "100%", label: "Tachograph compliance" },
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
