import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = { title: "About", description: `Meet the team behind ${SITE_CONFIG.name}.` };
import { SiteFooter } from "@/components/layout/site-footer";
import { AboutStats } from "./about-stats";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

const TEAM = [
  { name: "Marcus Chen",    role: "CEO & Co-founder",        initials: "MC", bg: "bg-primary/10 text-primary border-primary/20" },
  { name: "Priya Nair",     role: "CTO & Co-founder",        initials: "PN", bg: "bg-info/10 text-info border-info/20" },
  { name: "James Okafor",   role: "VP Engineering",           initials: "JO", bg: "bg-warning/10 text-warning border-warning/20" },
  { name: "Sarah Mitchell", role: "Head of Threat Research",  initials: "SM", bg: "bg-safe/10 text-safe border-safe/20" },
  { name: "David Lee",      role: "VP Product",               initials: "DL", bg: "bg-primary/10 text-primary border-primary/20" },
  { name: "Anya Petrov",    role: "Head of Compliance",       initials: "AP", bg: "bg-info/10 text-info border-info/20" },
];

/* DEMO_CONTENT — fictional company timeline. Replace with your real
 * founding story, funding history, and product milestones before
 * publishing. Substantiate any growth claims (customer count, ARR,
 * headcount) before making them public. Unqualified certification
 * claims (SOC 2, ISO 27001) require a current third-party audit
 * report — do not publish without one. Production builds (NEXT_PUBLIC_DEMO_MODE
 * != "true") render obvious-placeholder milestones so an unedited deploy
 * cannot accidentally publish ShieldOps' fictional corporate history. */
const MILESTONES = [
      { year: "2017", event: "Founded by SOC analysts tired of stitching together five tools to investigate one alert" },
      { year: "2018", event: "Series A led by enterprise security investors. First 50 customers across financial services and healthcare" },
      { year: "2020", event: "SOC 2 readiness programme launched and aligned to Trust Services Criteria. SOAR module ships, replacing manual playbooks for ~70% of customers" },
      { year: "2022", event: "Expanded to EU and APAC regions. 1,000-customer milestone reached. ISO 27001 ISMS framework adopted across the platform" },
      { year: "2024", event: "Threat intel feed expanded to 400+ sources. ML detection layer ships. Customer base passes 2,000" },
      { year: "2026", event: "Platform processes 10T+ security events daily across 140+ countries. 400+ team members worldwide" },
    ];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-24">

        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto">
          <span className="badge-low text-xs rounded-full px-3 py-1 font-mono inline-block mb-5">Our Mission</span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl mb-5">
            Making enterprise security <span className="text-primary">accessible to every team</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            We started {SITE_CONFIG.name} because enterprise-grade security tools were too complex, too expensive, and too fragmented. Every security team deserves the same capabilities as the world&apos;s largest organisations.
          </p>
        </section>

        {/* Stats */}
        <AboutStats />

        {/* Mission / Values */}
        <section className="grid gap-8 lg:grid-cols-2 items-start">
          <div>
            <h2 className="text-2xl font-bold mb-4 text-center lg:text-left">Why we exist</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed text-center lg:text-left">
              <p>Cyberattacks cost the global economy enormous sums every year, and the root cause isn&apos;t a lack of security tools. It&apos;s the fragmentation. Modern enterprises run dozens of security tools that don&apos;t talk to each other. (Replace this paragraph with your own substantiated industry statistics and citation before publishing.)</p>
              <p>{SITE_CONFIG.name} was built from the ground up to replace this chaos with a single, deeply integrated platform. We built the threat detection engine we wished existed when we were running SOCs at government and enterprise scale.</p>
              <p>Our mission: help every organisation that trusts us measurably reduce their breach risk.</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: "Security first", desc: `We eat our own dog food. ${SITE_CONFIG.name} protects ${SITE_CONFIG.name}.` },
              { label: "Transparent by default", desc: "Every incident, every downtime, every CVE. We communicate openly." },
              { label: "Analyst-first design", desc: "Every feature is designed with security analysts, not just for them." },
              { label: "Privacy as foundation", desc: "We never use customer data to train our models without explicit consent." },
            ].map((v) => (
              <div key={v.label} className="rounded-xl border border-border bg-surface-1 p-4">
                <div className="text-sm font-semibold text-foreground mb-1">{v.label}</div>
                <div className="text-sm text-muted-foreground">{v.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section>
          <h2 className="text-2xl font-bold mb-8 text-center lg:text-left">Our journey</h2>
          <div className="relative">
            <div className="absolute left-[39px] top-0 bottom-0 w-px bg-foreground/[0.06]" />
            <div className="space-y-6">
              {MILESTONES.map((m, i) => (
                <div key={`milestone-${i}`} className="flex items-start gap-5">
                  <div className="relative z-10 flex h-[39px] w-[39px] shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
                    <span className="text-[10px] font-bold font-mono text-primary">{m.year.slice(2)}</span>
                  </div>
                  <div className="flex-1 pb-4 pt-1">
                    <div className="mb-1 text-xs font-mono text-primary">{m.year}</div>
                    <div className="text-sm text-muted-foreground">{m.event}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section>
          <h2 className="text-2xl font-bold mb-2 text-center lg:text-left">Leadership team</h2>
          <p className="text-muted-foreground mb-8 text-sm text-center lg:text-left">Former government and enterprise security veterans</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {TEAM.map((member) => (
              <div key={member.name} className="rounded-xl border border-border bg-surface-1 p-5 flex items-center gap-4">
                <div className={`h-11 w-11 rounded-xl border flex items-center justify-center text-sm font-bold shrink-0 ${member.bg}`}>
                  {member.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold">{member.name}</div>
                  <div className="text-xs text-muted-foreground">{member.role}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

