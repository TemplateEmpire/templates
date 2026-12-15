/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import Link from "next/link";
import {
  ArrowRightLeft,
  HeartPulse,
  TestTubes,
  BellRing,
  Users,
  AlertTriangle,
  FileDown,
  Watch,
  BarChart3,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { AIDisclosure } from "@/components/ui/ai-disclosure";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* -- Data ----------------------------------------------------------------- */

const FEATURES = [
  {
    Icon: HeartPulse,
    title: "Longitudinal Vital Sign Trending",
    desc: "Heart rate, blood pressure, SpO2, and weight tracked over 12-month sparklines. Spot trends that single-point readings miss.",
  },
  {
    Icon: TestTubes,
    title: "Lab Results with Visual Range Bars",
    desc: "Color-coded range indicators and plain-language descriptions help both clinicians and patients understand results at a glance.",
  },
  {
    Icon: BellRing,
    title: "Anomaly Detection",
    desc: "Automated alerts when vitals deviate from a patient's established baseline, not just population norms, but their personal trend line.",
  },
  {
    Icon: Users,
    title: "Multi-Patient Cohort Comparison",
    desc: "Compare outcomes across patient cohorts for clinical research, quality improvement, and population health management.",
  },
  {
    Icon: AlertTriangle,
    title: "Clinical Stage Alerting",
    desc: "Proactive notifications surface before conditions become critical. Early detection reduces emergency interventions and improves outcomes.",
  },
  {
    Icon: FileDown,
    title: "Export to PDF & EHR Systems",
    desc: "One-click PDF reports for patients and HL7 FHIR-compatible exports for seamless interoperability with existing EHR infrastructure.",
  },
  {
    Icon: Watch,
    title: "Patient-Submitted Home Readings",
    desc: "Blood pressure monitors, glucose meters, and wearable devices feed data directly into the patient record for a complete clinical picture.",
  },
  {
    Icon: BarChart3,
    title: "Risk Stratification Scoring",
    desc: "Algorithmic risk scores help clinicians prioritize follow-up for high-risk patients, enabling proactive care rather than reactive treatment.",
  },
];

/* -- Page ----------------------------------------------------------------- */

export default function HealthMetricsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
                Health Metrics
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Clinical Intelligence
                <br />
                <span className="text-primary">at Your Fingertips</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                Transform raw vitals and lab data into actionable clinical
                insights. Longitudinal trending, anomaly detection, and risk
                stratification, all in one unified view.
              </p>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* AI Disclosure — anomaly detection and risk stratification use AI/ML */}
            <AIDisclosure
              variant="notice"
              message="Anomaly detection, risk stratification scoring, and clinical-stage alerting are AI-powered features. Results are decision-support tools for clinicians. They do not replace clinical judgement or diagnosis."
              className="mb-8"
            />
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                From Data Points to Clinical Decisions
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                Every metric is contextualized, trended, and connected to
                actionable clinical workflows.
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

        {/* Before vs After Comparison */}
        <section className="section-offscreen border-t border-border bg-card/40 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Before {SITE_CONFIG.name} vs After
              </h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                See how clinical intelligence transforms every aspect of patient data management.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { before: "Manual vital charting", after: "Automated trending with anomaly detection" },
                { before: "Paper lab results", after: "Plain-language explanations with visual ranges" },
                { before: "Reactive care", after: "Proactive alerts before conditions escalate" },
                { before: "Siloed data", after: "Unified patient 360 view" },
              ].map((row, i) => (
                <div
                  key={row.before}
                  className="animate-fade-up flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <span className="flex-1 text-center text-sm text-muted-foreground line-through decoration-muted-foreground/40 sm:text-right">
                    {row.before}
                  </span>
                  <ArrowRightLeft className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="flex-1 text-center text-sm font-medium text-foreground sm:text-left">
                    {row.after}
                  </span>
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
                See your patient data in a new light
              </h2>
              <p className="mb-8 text-muted-foreground">
                Clinicians using {SITE_CONFIG.name} health metrics catch anomalies an
                average of 3.2 days earlier than traditional chart review alone.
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
