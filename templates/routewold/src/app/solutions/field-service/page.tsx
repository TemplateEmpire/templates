import type { Metadata } from "next";
import Link from "next/link";
import { Wrench, Navigation2, Clock, Users, MapPin, BarChart3, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Field Service Solutions",
  description: `${SITE.name} for field service teams. Job scheduling, technician routing, and live visibility for service operations.`,
  alternates: { canonical: "/solutions/field-service/" },
};

const FEATURES = [
  { icon: Navigation2, title: "Technician Routing", description: "Optimise routes between service calls. Account for skill-matching, parts availability, and priority SLAs." },
  { icon: Clock, title: "Appointment Windows", description: "Schedule jobs within customer time-windows. Automated reminders and live ETA updates." },
  { icon: Users, title: "Skill-Based Assignment", description: "Match technicians to jobs based on certifications, experience, and proximity. Drag-and-drop reassignment." },
  { icon: MapPin, title: "Job Site Check-in", description: "Geofence-based arrival detection. Auto-log service start/end times with GPS proof." },
  { icon: Wrench, title: "Parts & Inventory", description: "Track van stock per technician. Auto-reorder alerts when parts drop below threshold." },
  { icon: BarChart3, title: "Service Analytics", description: "First-time fix rate, mean time to resolve, and technician utilisation dashboards." },
];

export default function FieldServiceSolutionPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <Badge variant="blue" className="inline-flex mb-4">Field Service</Badge>
            <h1 className="font-bold text-balance text-[var(--text-primary)] mb-5" style={{ fontSize: "var(--fs-5xl)" }}>
              Field service,{" "}
              <span className="text-[var(--accent-text)]">dispatched smarter</span>
            </h1>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto text-pretty" style={{ fontSize: "var(--fs-lg)" }}>
              Scheduling, routing, and real-time visibility for service teams. Send the right technician to the right job, every time.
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
