/* DEMO_CONTENT */
/*
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { MapPin, Clock, ArrowRight, Zap, Heart, Globe, TrendingUp } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Careers",
  description: `Join the team building ${SITE_CONFIG.name}. Open roles, our culture, and the benefits of working with us.`,
};

const PERKS = [
  { icon: Globe, label: "Remote-first", description: "Work from anywhere. We've optimised every process for async-first collaboration with minimal mandatory meetings." },
  { icon: Heart, label: "Health & wellness", description: "Comprehensive health, dental, and mental wellbeing cover for you and your dependents. Annual wellness stipend included." },
  { icon: TrendingUp, label: "Equity", description: "Meaningful equity for every full-time hire, with a long exercise window so you don't have to choose between leaving and losing your stake." },
  { icon: Zap, label: "AI tools budget", description: "$2,000 annual budget to experiment with whatever AI tools sharpen your craft - no manager approval needed." },
];

const VALUES = [
  {
    title: "We ship, then iterate",
    description: "We'd rather put something real in front of users than debate in a doc. Shipping is how we learn.",
  },
  {
    title: "Craft is non-negotiable",
    description: "We sweat the details: pixel alignment, response latency, error messages. Quality compounds.",
  },
  {
    title: "Default to transparency",
    description: "Roadmaps, financials, and decisions are shared openly. Context creates better work than control.",
  },
];

const OPENINGS = [
  {
    title: "Senior Full-Stack Engineer",
    team: "Engineering",
    location: "Remote",
    type: "Full-time",
    description: "Own end-to-end features across our Next.js editor and Python ML services. You'll ship to production weekly and own the surfaces you build long-term.",
  },
  {
    title: "Product Designer",
    team: "Design",
    location: "Remote",
    type: "Full-time",
    description: "Design the writing surfaces our customers spend hours in every day. Strong systems thinking and a portfolio of shipped product work expected.",
  },
  {
    title: "ML Engineer, LLM Integrations",
    team: "AI",
    location: "Remote",
    type: "Full-time",
    description: "Tune model selection, RAG pipelines, and evaluation harnesses. Experience with production inference and model evaluation methodology required.",
  },
  {
    title: "Developer Advocate",
    team: "Growth",
    location: "Remote",
    type: "Full-time",
    description: "Build content, examples, and integrations that turn developers into customers. Open-source maintainer experience strongly preferred.",
  },
  {
    title: "Enterprise Account Executive",
    team: "Sales",
    location: "Remote",
    type: "Full-time",
    description: "Lead consultative sales cycles with enterprise marketing and documentation teams. You'll own pipeline strategy, discovery, and expansion for high-intent accounts.",
  },
];

export default function CareersPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.55, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Careers
          </p>
          <h1 className="mb-5 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Help us build the future<br />of AI tooling
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            We are building a product ambitious teams rely on every day. Join a small, senior group where thoughtful systems, fast shipping, and careful craft matter.
          </p>
        </div>
      </section>

      <section className="px-6 pb-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 rounded-2xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-8 animate-enter">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">How we work</p>
            <p className="text-base text-(--text-secondary) leading-relaxed">
              We work asynchronously by default, write decisions down, and protect long blocks for deep work. Product, engineering, design, and research sit close together so customer feedback turns into shipped improvements quickly.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {VALUES.map((v, i) => (
              <div
                key={v.title}
                className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-5 animate-enter"
                style={{ animationDelay: `${i * 0.08 + 0.1}s` }}
              >
                <p className="mb-1 text-sm font-semibold text-(--text-primary)">{v.title}</p>
                <p className="text-xs text-(--text-secondary) leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-16">
        <div className="mx-auto max-w-4xl grid grid-cols-2 gap-4 md:grid-cols-4">
          {PERKS.map((perk, i) => (
            <div
              key={perk.label}
              className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-5 animate-enter"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <perk.icon className="mb-3 h-5 w-5 text-(--brand-accent-text)" />
              <p className="mb-1 text-sm font-semibold text-(--text-primary)">{perk.label}</p>
              <p className="text-xs text-(--text-secondary) leading-relaxed">{perk.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 font-display text-2xl font-normal tracking-tight">
            Open roles ({OPENINGS.length})
          </h2>
          <div className="space-y-3">
            {OPENINGS.map((job) => (
              <div
                key={job.title}
                className="group rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 transition-colors hover:border-(--brand-accent)/30 hover:bg-(--bg-surface-hover)"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-(--text-primary)">{job.title}</span>
                      <span className="rounded-full bg-(--brand-accent)/10 px-2 py-0.5 text-xs font-medium text-(--brand-accent-text)">{job.team}</span>
                    </div>
                    <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-(--text-tertiary)">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{job.type}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-(--text-secondary)">{job.description}</p>
                  </div>
                  <div className="shrink-0">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-(--glass-10) px-4 py-2 text-sm font-medium text-(--text-secondary) transition-colors group-hover:border-(--brand-accent)/40 group-hover:text-(--brand-accent-text)">
                      Apply <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-8 text-center">
            <p className="mb-1 text-sm font-semibold text-(--text-primary)">Don&apos;t see a match?</p>
            <p className="text-sm text-(--text-secondary)">
              Send your CV and a short note to{" "}
              <a href={`mailto:${SITE_CONFIG.contact.careers}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.careers}</a>
              . We&apos;re always interested in exceptional people.
            </p>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
