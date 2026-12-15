/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  Bell,
  ListOrdered,
  Globe,
  Repeat,
  ShieldAlert,
  CalendarSync,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* -- Data ----------------------------------------------------------------- */

const FEATURES = [
  {
    Icon: Clock,
    title: "Real-Time Availability Grid",
    desc: "Instant slot reservation with a 5-minute hold ensures patients never double-book. The grid updates in real time across all providers and locations.",
  },
  {
    Icon: CalendarDays,
    title: "Multi-Provider Calendar Views",
    desc: "Day, week, and month views with color-coded appointment types. Filter by provider, location, or service to find open slots in seconds.",
  },
  {
    Icon: Bell,
    title: "Automated Appointment Reminders",
    desc: "Configurable SMS, email, and push notifications at 24 hours and 2 hours before each appointment. Reduce no-shows by up to 38%.",
  },
  {
    Icon: ListOrdered,
    title: "Waitlist Intelligence",
    desc: "When a slot opens from a cancellation, the system automatically fills it from the waitlist, prioritized by clinical urgency and patient preference.",
  },
  {
    Icon: Globe,
    title: "Patient Self-Scheduling",
    desc: "Patients book directly through the portal with real-time insurance verification. No phone tag, no back-and-forth emails.",
  },
  {
    Icon: Repeat,
    title: "Appointment Type Management",
    desc: "Manage follow-up visit types, chronic care visit series, and appointment categories. Define visit durations and provider defaults for consistent scheduling.",
  },
  {
    Icon: ShieldAlert,
    title: "Conflict Detection & Double-Booking Prevention",
    desc: "The scheduling engine validates every booking against provider availability, room assignments, and equipment requirements before confirmation.",
  },
  {
    Icon: CalendarSync,
    title: "External Calendar Integration",
    desc: "Two-way sync with calendar providers keeps provider schedules accurate across all platforms.",
  },
];

/* -- Page ----------------------------------------------------------------- */

export default function SchedulingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                Scheduling
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Intelligent Scheduling
                <br />
                <span className="text-primary">for Modern Practices</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                Eliminate phone tag and no-shows with a scheduling engine built
                for the realities of clinical practice, multi-provider, multi-location,
                and patient-friendly from day one.
              </p>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Everything Your Front Desk Needs
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                From real-time availability to automated waitlist management,
                every scheduling workflow is covered.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature, i) => (
                <div
                  key={feature.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-6"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <feature.Icon
                      className="h-6 w-6 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How Scheduling Works */}
        <section className="section-offscreen border-t border-border bg-card/40 py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                How scheduling works
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Three steps from open calendar to confirmed appointment.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {[
                {
                  step: "1",
                  title: "Patient selects available slot",
                  desc: "Patients browse real-time availability by provider, location, or service and reserve a slot instantly through the portal.",
                },
                {
                  step: "2",
                  title: "Insurance verified automatically",
                  desc: "Eligibility and benefits are checked in real time before the appointment is confirmed. No manual calls to payers.",
                },
                {
                  step: "3",
                  title: "Confirmation sent to both parties",
                  desc: "Patient and provider receive instant confirmation via email and SMS, with calendar invites and pre-visit instructions attached.",
                },
              ].map((item, i) => (
                <div
                  key={item.step}
                  className="animate-fade-up relative rounded-2xl border border-border bg-card p-6 text-center"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {item.step}
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
            <div className="animate-fade-up">
              <h2 className="mb-4 text-3xl font-bold text-foreground">
                Ready to modernize your scheduling?
              </h2>
              <p className="mb-8 text-muted-foreground">
                Join 2,400+ care teams who have eliminated scheduling headaches
                and reduced no-shows with {SITE_CONFIG.name}.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link
                  href="/register/"
                  className="inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  Start free trial
                </Link>
                <Link
                  href="/contact/"
                  className="inline-flex h-11 items-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-accent"
                >
                  Request demo
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
