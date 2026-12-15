/* DEMO_CONTENT
 * Sample about-page content for demonstration purposes.
 * Replace all text, team members, and company details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import { Sparkles, Heart, Shield, Globe, Compass, Target } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

const VALUES = [
  {
    icon: Compass,
    title: "Built by hosts, for hosts",
    description:
      "Every feature comes out of a real host's day, turnover crunches, channel sync glitches, late-night guest messages. We test on our own portfolios before we ship.",
  },
  {
    icon: Shield,
    title: "Privacy by design",
    description:
      "Guest data is yours. Encrypted at rest (AES-256) and in transit (TLS 1.3), never used to train shared models. GDPR-ready out of the box for EU and UK operators.",
  },
  {
    icon: Heart,
    title: "Hospitality first",
    description:
      "We optimise for the guest experience, not the dashboard pageviews. The platform should fade into the background; your stays should feel personal.",
  },
  {
    icon: Globe,
    title: "Multi-region by default",
    description:
      "Currencies, languages, time zones, and regulatory regimes, all first-class. Adding a property in a new country shouldn't require a workaround.",
  },
  {
    icon: Sparkles,
    title: "Honest pricing",
    description:
      "Per-host pricing, not per-booking. No commission on guest payments. The platform's interest is your portfolio's profit, not its volume.",
  },
  {
    icon: Target,
    title: "Outcome-oriented",
    description:
      "We measure success in your RevPAR uplift, your review-score lift, and your hours back per week, not in dashboard sessions or active-feature counts.",
  },
];

const TEAM = [
  {
    name: "Catarina Mendes",
    role: "Co-founder & CEO",
    bio: `Ran a 22-property portfolio across Cascais and Sintra before co-founding ${SITE_CONFIG.name}. Believes most ops problems are coordination problems in disguise.`,
  },
  {
    name: "Rohan Acharya",
    role: "Co-founder & CTO",
    bio: "Distributed-systems engineer. Spent six years on calendar-sync infrastructure at a major OTA before getting frustrated enough to build it the right way.",
  },
  {
    name: "Yui Watanabe",
    role: "VP of Product",
    bio: "Came up through hospitality ops at boutique hotel groups in Kyoto and Lisbon. Pushes the team to ship fewer features, polished better.",
  },
  {
    name: "Olufemi Adeyemo",
    role: "Head of Engineering",
    bio: "Loves backend reliability and queue topology. Quietly responsible for the channel-sync code path you never have to think about.",
  },
  {
    name: "Mira Sato",
    role: "Head of Revenue Strategy",
    bio: "Twelve years across short-stay revenue management and dynamic pricing. The voice behind the lead-time pricing curves and the dynamic-pricing playbook.",
  },
  {
    name: "Daniel Okafor",
    role: "Head of Operations",
    bio: "Multi-property operator turned ops lead. Knows what 25 turnovers in a peak-season Friday looks like, and what tooling actually helps.",
  },
];

const TIMELINE = [
  {
    year: "2022",
    title: "The breakdown",
    description:
      "Catarina runs three channel-sync incidents in a single weekend across her Cascais portfolio. Spreadsheets, group chats, and four browser tabs aren't holding.",
  },
  {
    year: "2022",
    title: "First prototype",
    description:
      "Rohan and Catarina ship a private build of the channel-manager and reservation timeline. Used internally across 22 properties for six months.",
  },
  {
    year: "2023",
    title: "Closed beta",
    description:
      "Opened the platform to 40 hosts across Portugal, Spain, and Mexico. Lessons from the beta shaped the housekeeping board and the unified inbox.",
  },
  {
    year: "2024",
    title: "Public launch",
    description:
      "General availability with five-channel coverage. First multi-region operators (UK, US, AU) onboard within the first quarter.",
  },
  {
    year: "2026",
    /* [DEMO_CONTENT: replace with your verified milestone or remove] */
    title: "50,000+ properties",
    description:
      "Now powering portfolios from sole hosts to 200-property operators across 140+ countries. Same product principles, scaled to fit.",
  },
];

/* [DEMO_CONTENT: replace with your verified figures or remove this block] */
const STATS = [
  { value: "50,000+", label: "Properties managed" },
  { value: "2M+",     label: "Guest stays processed" },
  { value: "140+",    label: "Countries supported" },
  { value: "4.9/5",   label: "Average host rating" },
];

export default function AboutPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-[var(--bg-deep)]">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
            About {SITE_CONFIG.name}
          </p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-6xl">
            Built by hosts who got tired of{" "}
            <span className="italic text-[var(--brand-accent)]">duct-taping it together</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            {SITE_CONFIG.name} started as a private tool for one 22-property portfolio in Portugal. Today it
            runs short-stay operations for hosts and hospitality teams in 140+ countries, same product
            principles, scaled to fit.
          </p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="px-6 pb-16">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] px-5 py-6 text-center animate-enter"
            >
              <div
                className="font-display text-3xl font-normal tabular-nums text-[var(--brand-accent)] md:text-4xl"
              >
                {stat.value}
              </div>
              <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Mission */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
              Our mission
            </p>
            <h2 className="mb-4 font-display text-3xl font-normal tracking-tight md:text-4xl">
              Make multi-property hosting feel like single-property hosting
            </h2>
            <p className="mb-4 text-muted-foreground leading-relaxed">
              Adding the second property is where most hosts hit the wall, coordination overhead grows
              faster than revenue. {SITE_CONFIG.name} flattens that curve so adding the tenth property
              feels like adding the second.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Channels in step. Calendar in sync. Inbox in one place. Housekeeping on one screen. The
              dashboard fades into the background; the guest experience stays in the foreground.
            </p>
          </div>
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/8 bg-[var(--bg-surface)]">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-accent)]/15 to-transparent" />
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mb-3 font-display text-6xl font-normal text-[var(--brand-accent)] tabular-nums">
                    22%
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Avg. revenue uplift across <br /> portfolios on {SITE_CONFIG.name}
                  </p>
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
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
              Our values
            </p>
            <h2 className="font-display text-3xl font-normal tracking-tight md:text-4xl">What we stand for</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((value, i) => (
              <div
                key={value.title}
                className="group rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6 transition-all duration-300 hover:border-white/15 hover:shadow-[0_0_40px_var(--brand-glow)] animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 shadow-[0_0_20px_var(--brand-glow)]">
                  <value.icon className="h-5 w-5 text-[var(--brand-accent)]" strokeWidth={1.5} />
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
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
              The team
            </p>
            <h2 className="mb-3 font-display text-3xl font-normal tracking-tight md:text-4xl">
              Hosts, operators, and the engineers who finally got it right
            </h2>
            <p className="mx-auto max-w-xl text-muted-foreground">
              A team that has actually run portfolios, and built channel-sync infrastructure at the
              other end of the integration.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((person, i) => (
              <div
                key={person.name}
                className="group flex flex-col items-center rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6 text-center transition-all duration-300 hover:border-white/15 animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border border-white/10 bg-[var(--bg-elevated)]">
                  <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-[var(--brand-accent)]">
                    {person.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                </div>
                <h3 className="mb-0.5 text-base font-semibold">{person.name}</h3>
                <p className="mb-3 text-xs text-[var(--brand-accent-text)]">{person.role}</p>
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
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
              Our story
            </p>
            <h2 className="font-display text-3xl font-normal tracking-tight md:text-4xl">
              From one frustrated weekend to a platform
            </h2>
          </div>

          <div className="relative">
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-white/10" aria-hidden="true" />

            <div className="space-y-8">
              {TIMELINE.map((event, i) => (
                <div key={i} className="relative pl-12">
                  <div className="absolute left-[12px] top-1.5 h-[15px] w-[15px] rounded-full border-2 border-[var(--brand-accent)] bg-[var(--bg-deep)]" />
                  <p className="mb-1 text-xs font-semibold text-[var(--brand-accent-text)]">{event.year}</p>
                  <h3 className="mb-1 text-base font-semibold">{event.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{event.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
