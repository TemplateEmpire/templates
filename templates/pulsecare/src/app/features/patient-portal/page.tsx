/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import Link from "next/link";
import {
  MessageSquareLock,
  TestTubes,
  Pill,
  CalendarCheck,
  Video,
  Activity,
  ClipboardList,
  Smartphone,
  Fingerprint,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* -- Data ----------------------------------------------------------------- */

const FEATURES = [
  {
    Icon: MessageSquareLock,
    title: "Secure Messaging",
    desc: "HIPAA-compliant, end-to-end encrypted messaging with your care team. Patients ask questions, share photos, and get answers without a phone call.",
  },
  {
    Icon: TestTubes,
    title: "Lab Results with Context",
    desc: "Results arrive with plain-language explanations and visual range indicators so patients understand what their numbers mean.",
  },
  {
    Icon: Pill,
    title: "Prescription Refill Requests",
    desc: "Patients request refills with their preferred pharmacy pre-selected. The care team approves or adjusts without a single phone call.",
  },
  {
    Icon: CalendarCheck,
    title: "Appointment Booking & Rescheduling",
    desc: "Book, reschedule, or cancel appointments directly from the portal. No phone calls needed, no hold music endured.",
  },
  {
    Icon: Video,
    title: "Telehealth Visits",
    desc: "WebRTC-powered video visits launch directly from the portal. No app download, no plugins. Works on any modern browser.",
  },
  {
    Icon: Activity,
    title: "Health Timeline",
    desc: "A longitudinal view of visits, labs, medications, and vitals gives patients a complete picture of their health journey in one scrollable feed.",
  },
  {
    Icon: ClipboardList,
    title: "Smart Intake Forms",
    desc: "Conditional logic ensures patients only see relevant questions. Save-and-continue lets them complete forms at their own pace before the visit.",
  },
  {
    Icon: Smartphone,
    title: "Mobile-First Design",
    desc: "78% of patient portal interactions happen on mobile. Every screen, every workflow, and every interaction is optimized for touch-first use.",
  },
  {
    Icon: Fingerprint,
    title: "MFA & Advanced Authentication",
    desc: "Multi-factor authentication options keep patient accounts secure. Platform-level biometric support (Face ID, Touch ID) is available when deployed on compatible devices, implementation by developer.",
  },
];

/* -- Page ----------------------------------------------------------------- */

export default function PatientPortalPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                Patient Portal
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                A Patient Portal
                <br />
                <span className="text-primary">That Patients Actually Use</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                Most patient portals collect dust. Ours sees 78% mobile adoption
                because it was designed around what patients actually need, not what legacy EHR vendors bolt on as an afterthought.
              </p>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Built for Patients, Not Administrators
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Every feature is designed to reduce phone calls, eliminate
                paperwork, and give patients ownership of their health.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

        {/* Testimonial */}
        <section className="section-offscreen border-t border-border bg-card/40 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up text-center">
              <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <MessageSquareLock className="h-6 w-6 text-primary" aria-hidden="true" />
              </div>
              <blockquote className="text-lg font-medium leading-relaxed text-foreground sm:text-xl">
                &ldquo;Since switching to {SITE_CONFIG.name}&apos;s patient portal, our call volume dropped 60% and patient satisfaction scores jumped 18 points.&rdquo;
              </blockquote>
              <p className="mt-4 text-sm text-muted-foreground">
                Practice Manager, Metro Health Clinic (sample quote)
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
            <div className="animate-fade-up">
              <h2 className="mb-4 text-3xl font-bold text-foreground">
                Give your patients the portal they deserve
              </h2>
              <p className="mb-8 text-muted-foreground">
                See why practices that switch to {SITE_CONFIG.name} see patient portal
                adoption jump from 23% to over 70% within the first quarter.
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
