/* DEMO_CONTENT */
/*
 * This page contains sample marketing copy for demonstration purposes:
 * the "From garage to N+ teams" headline metric, fictional team bios,
 * and timeline events. Replace every claim with your
 * own substantiable copy before publishing. The N+ team count comes from
 * SITE_CONFIG.marketing.activeTeamsCount / activeTeamsClaim. Edit there to update the
 * full kit at once. See DEMO_CONTENT.md for the complete checklist.
 */
import type { Metadata } from "next";
import { Zap, Heart, Shield, Globe, Sparkles, Target } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG, formatActiveTeamsClaim } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `Meet the team behind ${SITE_CONFIG.name}, our mission, our values, and the story of how we got here.`,
};

const VALUES = [
  { icon: Zap, title: "Speed without sacrifice", description: "Sub-second drafts, sub-200ms streaming first token, and a model picker that lets you trade speed for quality on a per-document basis." },
  { icon: Shield, title: "Privacy by design", description: "Your content is encrypted at rest and in transit, never used to train shared models, and fully exportable. Continuous monitoring, audit-ready logging, and data-residency options for regulated workloads." },
  { icon: Heart, title: "Craft over features", description: "We sweat the details - empty states, error messages, the timing of a streaming token. Quality compounds; shortcuts don't." },
  { icon: Globe, title: "Built for everyone", description: "Twelve supported languages, WCAG 2.2 AA accessibility, and a brand-voice profile that stays consistent across every region you ship in." },
  { icon: Sparkles, title: "AI you can trust", description: "Voice-match scores on every draft, model attribution on every output, and a human review step recommended for every published piece." },
  { icon: Target, title: "Outcome-oriented", description: "Voice-match scoring on every draft, source-aware reviews, and analytics that connect each piece of content to the team workflow that produced it. Speed that compounds across the team." },
];

const TEAM = [
  { name: "Demo Founder A", role: "CEO & Co-founder", bio: "Previously led platform engineering at a series-B fintech. Built four developer tools before realising the same problems kept recurring." },
  { name: "Demo Founder B", role: "CTO & Co-founder", bio: "Distributed systems specialist. Spent six years on payments infrastructure before switching to APIs that don't lose money when they break." },
  { name: "Demo Leader C", role: "VP of Product", bio: "Led product at two consumer-AI companies. Believes the best AI tools disappear into the workflow rather than announcing themselves." },
  { name: "Demo Leader D", role: "Head of Engineering", bio: "Built real-time collaboration infrastructure that's now used by three of the top productivity SaaS products." },
  { name: "Demo Leader E", role: "Head of Design", bio: "Former design lead at a design-tools company. Maintains that empty states deserve as much love as the happy path." },
  { name: "Demo Leader F", role: "Head of AI Research", bio: "Published NLP papers on retrieval-augmented generation. Now turns research into ship-ready features." },
];

const TIMELINE = [
  { year: "2022", title: "The spark", description: "Founded by two engineers tired of rewriting the same brand-voice prompt in five different tools every week. Decided to make it a product." },
  { year: "2023", title: "First prototype", description: "Built the voice-profile model and the inline editor in eight weeks. Shipped to twelve design-partner teams across SaaS and content marketing." },
  { year: "2023", title: "Early validation", description: "Closed seed round with strong product-market signals - 89% week-4 retention across early customers, three teams expanding from pilot to org-wide rollout." },
  { year: "2024", title: "Public beta", description: `${SITE_CONFIG.name} opened to public beta. 3,200 teams onboarded in the first 90 days; voice-match scoring shipped as the default review surface.` },
  { year: "2024", title: "API platform", description: "Streaming API plus TypeScript, Python, and Go SDKs shipped. Powering AI writing surfaces inside three top-100 SaaS products by end of year." },
  { year: "2025", title: "Scaling across teams", description: `${SITE_CONFIG.name} is now used by modern writing teams across multiple regions. Twelve supported languages with the same brand-voice profile across all of them.` },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            About {SITE_CONFIG.name}
          </p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-6xl">
            We believe AI should amplify humans, not replace them
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            {/* Template literal, not JSX text: the space after the expression was
                being dropped at build time when the expression opened the line,
                rendering "Ariawas founded". Holding the whole sentence in one
                string puts the spacing beyond the JSX whitespace rules. */}
            {`${SITE_CONFIG.name} was founded on a simple idea: the best writing assistant does not write for you, it thinks with you. We are building AI that makes every team's content better, faster, and more authentic.`}
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Our mission</p>
            <h2 className="mb-4 font-display text-3xl font-normal tracking-tight md:text-4xl">
              Make publish-ready content accessible to every team
            </h2>
            <p className="mb-4 text-muted-foreground leading-relaxed">
              We started {SITE_CONFIG.name} because writing tools either felt soulless (template-driven, generic AI) or felt like a chore (sophisticated but slow). The best tool should be invisible - your team writes, the AI thinks alongside, and the brand voice stays consistent without anyone fighting for it.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Today, {SITE_CONFIG.name} powers writing for solo founders, marketing teams, and engineering documentation orgs across multiple regions. The mission stays the same: make publish-ready content accessible to every team.
            </p>
          </div>
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-(--glass-8) bg-(--bg-surface)">
              <div className="absolute inset-0 bg-gradient-to-br from-(--brand-accent)/10 to-transparent" />
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mb-3 text-5xl font-bold text-(--brand-accent-text)">{formatActiveTeamsClaim()}</div>
                  <p className="text-sm text-muted-foreground">writing teams ship with {SITE_CONFIG.name}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Values */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Our values</p>
            <h2 className="font-display text-3xl font-normal tracking-tight md:text-4xl">What we stand for</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((value, i) => (
              <div
                key={value.title}
                className="group rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 transition-all duration-300 hover:border-(--glass-15) hover:shadow-[0_0_40px_var(--brand-glow)] animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-(--glass-10) bg-(--glass-5) shadow-[0_0_20px_var(--brand-glow)]">
                  <value.icon className="h-5 w-5 text-(--brand-accent-text)" strokeWidth={1.5} />
                </div>
                <h3 className="mb-2 text-base font-semibold">{value.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Team */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">The team</p>
            <h2 className="mb-3 font-display text-3xl font-normal tracking-tight md:text-4xl">Built by people who care</h2>
            <p className="mx-auto max-w-xl text-muted-foreground">
              A small team of engineers, designers, and researchers who have shipped AI products at scale.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((person, i) => (
              <div
                key={person.name}
                className="group flex flex-col items-center rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 text-center transition-all duration-300 hover:border-(--glass-15) animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border border-(--glass-10) bg-(--bg-elevated)">
                  <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-(--brand-accent-text)">
                    {person.name.split(" ").map(n => n[0]).join("")}
                  </div>
                </div>
                <h3 className="mb-0.5 text-base font-semibold">{person.name}</h3>
                <p className="mb-3 text-xs text-(--brand-accent-text)">{person.role}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{person.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Timeline */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Our story</p>
            <h2 className="font-display text-3xl font-normal tracking-tight md:text-4xl">From garage to {formatActiveTeamsClaim()} teams</h2>
          </div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-(--glass-10)" aria-hidden="true" />

            <div className="space-y-8">
              {TIMELINE.map((event) => (
                <div key={`${event.year}-${event.title}`} className="relative pl-12">
                  {/* Dot */}
                  <div className="absolute left-[12px] top-1.5 h-[15px] w-[15px] rounded-full border-2 border-(--brand-accent) bg-(--bg-deep)" />
                  <p className="mb-1 text-xs font-semibold text-(--brand-accent-text)">{event.year}</p>
                  <h3 className="mb-1 text-base font-semibold">{event.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{event.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Ethics */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-10">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10">
              <Shield className="h-5 w-5 text-(--brand-accent-text)" />
            </div>
            <h3 className="text-xl font-semibold">Our AI Ethics Commitment</h3>
          </div>
          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>AI should make people more capable, not less accountable. We design every workflow around transparency, review, and user control.</p>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong className="text-foreground">Training policy:</strong> Customer documents never train shared models without explicit opt-in.</li>
              <li><strong className="text-foreground">Source transparency:</strong> Source documents and confidence cues appear wherever retrieval is used.</li>
              <li><strong className="text-foreground">Human review:</strong> Published content should always pass through a responsible human editor.</li>
              <li><strong className="text-foreground">Model evaluation:</strong> Output quality, bias, and safety are reviewed before new model tiers roll out.</li>
              <li><strong className="text-foreground">Research policy:</strong> Material AI changes are documented in the changelog with customer-facing migration notes.</li>
            </ul>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
