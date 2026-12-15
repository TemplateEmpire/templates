/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import {
  ArrowRight,
  Camera,
  CheckCircle,
  FileText,
  MonitorPlay,
  Pill,
  ScreenShare,
  ShieldCheck,
  Signal,
  Users,
  Video,
} from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* ── Data ─────────────────────────────────────────────────────────── */

const FEATURES = [
  {
    Icon: Video,
    title: "HD Video: No App Required",
    desc: "WebRTC-powered HD video works in any modern browser. Patients click a link and join. No downloads, no accounts, no friction.",
  },
  {
    Icon: Camera,
    title: "Pre-Visit Tech Check",
    desc: "Camera, microphone, and connection are automatically tested before the visit starts, so technical issues never eat into clinical time.",
  },
  {
    Icon: Users,
    title: "Virtual Waiting Room",
    desc: "Patients see estimated wait time and their queue position. Providers control when each patient enters the visit.",
  },
  {
    Icon: MonitorPlay,
    title: "In-Visit Chart Overlay",
    desc: "Providers see the patient's history, medications, and recent labs in a side panel while on camera. No switching between windows.",
  },
  {
    Icon: ScreenShare,
    title: "Screen Sharing",
    desc: "Review lab results, imaging, and care plans together in real time. Patients can share their screen too for tech-assisted assessments.",
  },
  {
    Icon: FileText,
    title: "Auto-Generated Visit Summary",
    desc: "Post-visit summary is automatically created from the encounter and shared with the patient via their portal within minutes.",
  },
  {
    Icon: Pill,
    title: "E-Prescribing",
    desc: "Prescribe medications directly from the telehealth session. Integrations with major pharmacy networks for seamless fulfillment.",
  },
  {
    Icon: Users,
    title: "Group Visits (Up to 8)",
    desc: "Therapy sessions, support groups, and family conferences with up to 8 participants. Full HIPAA-compliant recording consent management.",
  },
  {
    Icon: ShieldCheck,
    title: "Recording Consent Management",
    desc: "Compliant with state-by-state recording laws. Consent is captured before recording begins and stored alongside the encounter record.",
  },
  {
    Icon: Signal,
    title: "99.9% Uptime SLA",
    desc: "Automatic failover to audio-only mode if bandwidth drops below threshold. Redundant infrastructure ensures visits are never interrupted.",
  },
];

const STATS = [
  { value: "99.9%", label: "Uptime SLA" },
  { value: "0", label: "App downloads required" },
  { value: "8", label: "Max group visit participants" },
  { value: "<2s", label: "Average connection time" },
];

/* ── Page ─────────────────────────────────────────────────────────── */

export default function TelehealthPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                HIPAA-compliant video visits
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Telehealth That Feels Like
                <br />
                <span className="text-primary">In-Person Care</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                HD video, chart overlays, e-prescribing, and group visits, all in the
                browser, all HIPAA-compliant, all without asking patients to download
                another app.
              </p>
            </div>
          </div>
        </section>

        {/* ── Stats ─────────────────────────────────────────────────── */}
        <section className="border-b border-border bg-card py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {STATS.map((stat, i) => (
                <div
                  key={stat.label}
                  className="animate-fade-up text-center"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="text-3xl font-bold text-primary sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features Grid ─────────────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Every feature a virtual visit needs
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Built from the ground up for clinical workflows, not a generic video
                call with a healthcare label slapped on.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
              {FEATURES.map((f, i) => (
                <div
                  key={f.title}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-8"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <f.Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-foreground">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How It Works ──────────────────────────────────────────── */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                A visit in four steps
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                From booking to follow-up, every step is streamlined for both
                patient and provider.
              </p>
            </div>

            <div
              className="animate-fade-up space-y-4"
              style={{ animationDelay: "100ms" }}
            >
              {[
                { step: "1", label: "Patient books online or receives a visit link from the care team" },
                { step: "2", label: "Pre-visit tech check verifies camera, mic, and connection automatically" },
                { step: "3", label: "Provider joins with chart overlay, shares screen, prescribes as needed" },
                { step: "4", label: "Visit summary is auto-generated and sent to the patient portal" },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 rounded-xl border border-border bg-card p-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {item.step}
                  </span>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Compliance Checklist ───────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-8 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Compliance built in
              </h2>
            </div>

            <div
              className="animate-fade-up grid gap-3 sm:grid-cols-2"
              style={{ animationDelay: "100ms" }}
            >
              {[
                "End-to-end encryption for every session",
                "BAA available with qualifying plans",
                "Infrastructure aligned to SOC 2 Type II",
                "State-by-state recording consent",
                "Audit logs for every session",
                "Automatic session timeout controls",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
                  <CheckCircle className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────────── */}
        <section className="section-offscreen border-t border-border bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <div className="animate-fade-up">
              <Video className="mx-auto mb-4 h-8 w-8 text-primary" aria-hidden="true" />
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                See it in action
              </h2>
              <p className="mx-auto mb-8 max-w-lg text-muted-foreground">
                Schedule a live demo and experience the telehealth platform your
                patients and providers will actually enjoy using.
              </p>
              <a
                href="/contact/"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Request a Demo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
