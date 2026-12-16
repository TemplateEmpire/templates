/* DEMO_CONTENT
 * Sample about-page content for demonstration purposes.
 * Replace all text, team members, and company details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { Scale, Heart, Shield, Clock, Sparkles, Target } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about the team and mission behind ${SITE_CONFIG.name}: practice management built by lawyers, for lawyers.`,
  openGraph: {
    title: `About | ${SITE_CONFIG.name}`,
    description: `Learn about the team and mission behind ${SITE_CONFIG.name}: practice management built by lawyers, for lawyers.`,
  },
};

const VALUES = [
  { icon: Scale, title: "Designed for legal work", description: "Every feature is built around real legal workflows (matter intake, billing, deadlines) not generic project management." },
  { icon: Shield, title: "Security by design", description: "Client data is held in trust. AES-256 encryption at rest and TLS 1.3 in transit." },
  { icon: Heart, title: "Craft over features", description: "We ship fewer things, better. Every surface is polished, accessible, and tested before it reaches your firm." },
  { icon: Clock, title: "Time is billable", description: `We believe every minute of legal work has value. ${SITE_CONFIG.name} is built to capture all of it, not some of it.` },
  { icon: Sparkles, title: "Transparent pricing", description: "Clear, predictable pricing. No per-matter fees, no hidden surcharges, no surprise charges at month end." },
  { icon: Target, title: "Outcome-oriented", description: "We measure our success by the profitability and efficiency gains we deliver to your firm." },
];

const TEAM = [
  // [CUSTOMISE: replace demo personas with your actual team members and their real bios]
  { name: "Eleanor Voss", role: "CEO & Co-founder", bio: "Former commercial litigator who spent a decade frustrated by practice management software before deciding to fix it." },
  { name: "James Okafor", role: "CTO & Co-founder", bio: "Systems engineer with a background in fintech compliance infrastructure and distributed systems." },
  { name: "Priya Sharma", role: "VP of Product", bio: `Product leader who spent seven years building legal tech at two enterprise firms before joining ${SITE_CONFIG.name}.` },
  { name: "Tom Whitfield", role: "Head of Engineering", bio: "Full-stack engineer obsessed with reliability, performance, and developer experience." },
  { name: "Nadia Christodoulou", role: "Head of Design", bio: "Accessibility-first designer who believes the best legal software is invisible." },
  { name: "Michael Torres", role: "Head of Customer Success", bio: "Former law firm administrator who has moved many teams onto practice management software." },
];

const TIMELINE = [
  { year: "2023", title: "The problem", description: "Eleanor, a practising solicitor, tracks how much time she loses every week to billing admin and missed deadlines." },
  { year: "2023", title: "First prototype", description: "Eleanor and James build the first working version and run it live on a small law firm." }, // [CUSTOMISE: update to reflect your actual origin story]
  { year: "2024", title: "The team", description: "The founding team comes together and the first firms move their live matters across." }, // [CUSTOMISE: replace with your actual launch metrics]
  { year: "2024", title: "Public launch", description: "Open to every firm. LEDES billing and conflict checking shipped." }, // [CUSTOMISE: replace with your actual launch metrics]
  { year: "2025", title: "Documents and reports", description: "The document vault, version history, and profitability reports ship." }, // [CUSTOMISE: replace with your actual milestone metric]
];

export default function AboutPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            About {SITE_CONFIG.name}
          </p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-6xl">
            Built by lawyers, for lawyers
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            {SITE_CONFIG.name} was founded by a practising solicitor who was tired of practice management software designed by people who had never run a matter in their life. We built the platform we wished existed.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Our mission</p>
            <h2 className="mb-4 font-display text-3xl font-normal tracking-tight md:text-4xl">
              Every matter. Every minute. Managed.
            </h2>
            <p className="mb-4 text-muted-foreground leading-relaxed">
              We believe the practice of law should be supported by software that is as disciplined and precise as the profession itself. {SITE_CONFIG.name} brings matter tracking, time billing, documents, and client management into a single coherent workspace.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Our platform handles the administrative complexity so your team can focus on the legal work that matters.
            </p>
          </div>
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-tint/8 bg-(--bg-surface)">
              <div className="absolute inset-0 bg-gradient-to-br from-(--brand-accent)/10 to-transparent" />
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mb-3 text-6xl font-bold text-(--brand-accent-text) tabular-nums">8</div>
                  <p className="text-sm text-muted-foreground">tools in one workspace</p>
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
                className="group rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 transition-all duration-300 hover:border-tint/15 hover:shadow-[0_0_40px_var(--brand-glow)] animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-tint/10 bg-tint/5 shadow-[0_0_20px_var(--brand-glow)]">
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
              A team of lawyers, engineers, and product leaders who all share the same frustration with the status quo in legal tech.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((person, i) => (
              <div
                key={person.name}
                className="group flex flex-col items-center rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 text-center transition-all duration-300 hover:border-tint/15 animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border border-tint/10 bg-(--bg-elevated)">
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
            <h2 className="font-display text-3xl font-normal tracking-tight md:text-4xl">The journey so far</h2>
          </div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-tint/10" aria-hidden="true" />

            <div className="space-y-8">
              {TIMELINE.map((event, i) => (
                <div key={i} className="relative pl-12">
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

      <Footer />
    </main>
  );
}
