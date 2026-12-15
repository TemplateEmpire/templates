"use client";

import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

/* DEMO_CONTENT - fictional roles and perks. Replace with your real
 * open positions and approved benefits language before publishing. */

type JobType = "Full-time" | "Contract";
type Location = "Remote" | "San Francisco, CA" | "London, UK";

interface Job {
  title: string;
  team: string;
  type: JobType;
  location: Location;
  desc: string;
}

// CUSTOMISE: job descriptions contain example scale claims and compliance
// references. Replace with figures and programmes
// that reflect your actual organisation before publishing.
const JOBS: Job[] = [
  {
    title: "Senior Backend Engineer",
    team: "Infrastructure",
    type: "Full-time",
    location: "Remote",
    desc: "Own the reliability of our API gateway at 12M+ requests per month. Deep expertise in Go or Rust required.",
  },
  {
    title: "Developer Advocate",
    team: "DevRel",
    type: "Full-time",
    location: "Remote",
    desc: "Build relationships with our developer community, create content, and shape our SDK strategy.",
  },
  {
    title: "Product Designer",
    team: "Design",
    type: "Full-time",
    location: "San Francisco, CA",
    desc: "Design the interfaces developers interact with daily. Obsessed with developer UX.",
  },
  {
    title: "Technical Writer",
    team: "Documentation",
    type: "Full-time",
    location: "Remote",
    desc: "Write the reference docs, guides, and tutorials that make the platform a joy to use.",
  },
  {
    title: "Security Engineer",
    team: "Security",
    type: "Full-time",
    location: "London, UK",
    desc: "Protect our infrastructure and customer data. Lead our compliance programme spanning continuous monitoring, evidence collection, and audit-ready reporting.",
  },
];

const PERKS = [
  "Remote-first with optional offices in SF and London",
  "Competitive salary plus meaningful equity",
  "Unlimited paid time off (minimum 25 days)",
  "$2,000 home office setup budget",
  "Comprehensive health, dental, and mental wellbeing cover",
  "Quarterly team offsites and a $1,500 annual learning budget",
];

const VALUES = [
  {
    title: "Ship daily",
    desc: "Small batches, fast feedback. Every PR is reviewed in under 2 hours.",
  },
  {
    title: "Own your craft",
    desc: "You pick the tools, the architecture, the approach. We trust engineers to make the call.",
  },
  {
    title: "Document everything",
    desc: "Great docs aren't optional: they're how we scale knowledge across timezones.",
  },
] as const;

export default function CareersPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <MotionSection
          variants={smoothStagger}
          initial="hidden"
          animate="visible"
          className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-3xl">
            <MotionDiv variants={smoothFadeUp}>
              <p className="font-mono text-xs text-[var(--brand-accent)]">{"// careers"}</p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Build tools developers love</h1>
              <p className="mt-5 text-lg leading-relaxed text-[var(--text-secondary)]">
                We&apos;re a small team with outsized impact. Every person here shapes the product, and the culture.
              </p>
            </MotionDiv>
          </div>
        </MotionSection>

        <section className="border-b border-[var(--border-primary)] px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <MotionDiv variants={smoothStagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-8">
              <MotionDiv variants={smoothFadeUp}>
                <p className="font-mono text-xs text-[var(--brand-accent)]">{"// culture"}</p>
              </MotionDiv>

              <MotionDiv variants={smoothFadeUp} className="rounded-lg border-l-2 border-[var(--brand-accent)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">How we work</h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  We optimise for autonomy, speed, and clarity. No standups for the sake of standups, just focused engineers shipping great
                  software with full context.
                </p>
              </MotionDiv>

              <div className="grid gap-4 sm:grid-cols-3">
                {VALUES.map((value) => (
                  <MotionDiv
                    key={value.title}
                    variants={smoothFadeUp}
                    className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5"
                  >
                    <p className="font-semibold text-[var(--text-primary)]">{value.title}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-tertiary)]">{value.desc}</p>
                  </MotionDiv>
                ))}
              </div>
            </MotionDiv>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-xl font-semibold text-[var(--text-primary)]">Open roles</h2>
            <MotionDiv variants={smoothStagger} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-3">
              {JOBS.map((job) => (
                <MotionDiv
                  key={job.title}
                  variants={smoothFadeUp}
                  className="group rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-strong)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{job.title}</p>
                      <p className="mt-0.5 text-xs text-[var(--brand-accent)]">{job.team}</p>
                    </div>
                    <Link
                      href="/contact/"
                      className="rounded-md border border-[var(--border-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)]"
                    >
                      Apply
                    </Link>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{job.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--text-tertiary)]">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {job.type}
                    </span>
                  </div>
                </MotionDiv>
              ))}
            </MotionDiv>
          </div>
        </section>

        <section className="border-t border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-xl font-semibold text-[var(--text-primary)]">Perks &amp; benefits</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
