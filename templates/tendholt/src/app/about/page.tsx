/* DEMO_CONTENT
 * Sample about-page content for Tendholt — Service Business CRM.
 * Replace all text, team members, and company details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import { Heart, Handshake, Clock, Shield, Star, Users } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StatValue } from "@/components/ui/stat-value";
import { SITE_CONFIG } from "@/lib/site-config";

const VALUES = [
  { icon: Heart, title: "Built for the self-employed", description: "We started with service businesses in mind, not enterprises. Every feature is designed for solo traders and small studios." },
  { icon: Clock, title: "Time is your most valuable asset", description: "Every minute Tendholt saves on admin is a minute you spend doing the work you love or resting. We never add complexity without purpose." },
  { icon: Handshake, title: "Honest & transparent", description: "Clear pricing, plain English terms, and no dark patterns. What you see is what you get, always." },
  { icon: Shield, title: "Privacy & security first", description: "Your client data is your data. Encrypted at rest, in transit, and never sold. Export or delete it whenever you like." },
  { icon: Star, title: "Quality over quantity", description: "We'd rather do six things brilliantly than sixty things adequately. Every feature earns its place through real business impact." },
  { icon: Users, title: "A community, not just a customer base", description: "We build in public, listen to every support request, and treat user feedback as product direction. You're shaping Tendholt with us." },
];

/* DEMO_CONTENT — fictional team members */
const TEAM = [
  { name: "Rachel T.", role: "CEO & Co-founder", bio: "Former salon owner who spent too much Saturday morning on WhatsApp taking bookings. Built Tendholt to solve her own problem." },
  { name: "Ben K.", role: "CTO & Co-founder", bio: "Full-stack engineer with a background in payments infrastructure. Obsessed with reliability and zero-downtime deploys." },
  { name: "Nadia F.", role: "Head of Product", bio: "Product leader who interviews at least 10 service business owners every month. Customer insight drives every roadmap decision." },
  { name: "Tom H.", role: "Head of Design", bio: "UX designer who believes great software should feel as natural as a conversation. Accessibility is non-negotiable." },
  { name: "Priya M.", role: "Head of Engineering", bio: "Distributed systems specialist focused on making Tendholt fast, scalable, and resilient, even at peak booking windows." },
  { name: "Liam C.", role: "Head of Customer Success", bio: "Formerly ran a personal training business for five years. Speaks the language of service business owners fluently." },
];

/* Each figure counts up when it scrolls into view (see <StatValue>). */
const STATS = [
  { end: 1, suffix: "", label: "calendar for every booking", useLocale: false },
  { end: 3, suffix: "", label: "loyalty tiers", useLocale: false },
  { end: 14, suffix: "", label: "days free", useLocale: false },
  { end: 24, suffix: "/7", label: "online booking", useLocale: false },
];

const TIMELINE = [
  { year: "2022", title: "The idea", description: "Rachel T. spends 8 hours one weekend manually managing bookings over WhatsApp and vows to build something better." },
  { year: "2023", title: "First prototype", description: "Ben and Rachel build the first version in 12 weeks. 50 beta businesses are booked within the first month." },
  { year: "2023", title: "The team grows", description: "Nadia and Tom join to scale product and design. Stripe integration launches." },
  { year: "2024", title: "Public launch", description: "Tendholt opens to all. SMS reminders and review aggregation ship." },
  { year: "2025", title: "Team plan & beyond", description: "Multi-staff calendars, loyalty tiers, and the mobile app launch." },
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
          <h1 className="mb-6 font-display text-4xl font-semibold tracking-tight md:text-5xl lg:text-6xl">
            Software for the people who do the work
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-(--text-secondary)">
            {SITE_CONFIG.name} was built by service business owners, for service business owners. We
            know the pain of juggling bookings, chasing payments, and losing track of loyal clients, because we lived it.
          </p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="px-6 pb-20" aria-label="Key statistics">
        <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-6 rounded-2xl border border-tint/8 bg-(--bg-elevated) p-8 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-1 text-center">
              <dt className="text-sm text-(--text-tertiary)">{s.label}</dt>
              <dd className="font-display text-3xl font-bold tabular-nums text-(--text-primary)">
                <StatValue
                  end={s.end}
                  suffix={s.suffix}
                  useLocale={s.useLocale}
                />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Mission */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              Our mission
            </p>
            <h2 className="mb-4 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Give independent businesses the tools that were only available to big companies
            </h2>
            <p className="mb-4 leading-relaxed text-(--text-secondary)">
              For too long, the best scheduling, CRM, and payment tools were designed for teams of
              20 or 200. Solo traders and small studios got watered-down versions or stitched
              together spreadsheets.
            </p>
            <p className="leading-relaxed text-(--text-secondary)">
              Tendholt is the professional platform built specifically for independent service
              businesses, built to the same standard as enterprise software, priced for people
              who work for themselves.
            </p>
          </div>
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-tint/8 bg-(--bg-surface)">
              <div className="absolute inset-0 bg-gradient-to-br from-(--brand-accent)/10 to-transparent" />
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mb-3 font-display text-6xl font-bold text-(--brand-accent-text)">
                    24/7
                  </div>
                  <p className="text-sm text-(--text-tertiary)">
                    online booking with {SITE_CONFIG.name}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Values */}
      <section className="px-6 py-20" aria-labelledby="values-heading">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              Our values
            </p>
            <h2
              id="values-heading"
              className="font-display text-3xl font-semibold tracking-tight md:text-4xl"
            >
              What we stand for
            </h2>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((value, i) => (
              <li
                key={value.title}
                className="group rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 transition-all duration-300 hover:border-tint/15 hover:shadow-[0_0_40px_var(--brand-glow)] animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-tint/10 bg-tint/5 shadow-[0_0_20px_var(--brand-glow)]">
                  <value.icon
                    className="h-5 w-5 text-(--brand-accent-text)"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mb-2 text-base font-semibold text-(--text-primary)">{value.title}</h3>
                <p className="text-sm leading-relaxed text-(--text-secondary)">{value.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Team */}
      <section className="px-6 py-20" aria-labelledby="team-heading">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              The team
            </p>
            <h2
              id="team-heading"
              className="mb-3 font-display text-3xl font-semibold tracking-tight md:text-4xl"
            >
              Built by people who&apos;ve been there
            </h2>
            <p className="mx-auto max-w-xl text-(--text-secondary)">
              Between us we have run service businesses, built payment systems, and designed booking
              apps. Tendholt brings all of that together.
            </p>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((person, i) => (
              <li
                key={person.name}
                className="flex flex-col items-center rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 text-center transition-all duration-300 hover:border-tint/15 animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-tint/10 bg-(--bg-elevated) text-xl font-bold text-(--brand-accent-text)">
                  {person.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <h3 className="mb-0.5 text-base font-semibold text-(--text-primary)">{person.name}</h3>
                <p className="mb-3 text-xs text-(--brand-accent-text)">{person.role}</p>
                <p className="text-sm leading-relaxed text-(--text-secondary)">{person.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Timeline */}
      <section className="px-6 py-20" aria-labelledby="timeline-heading">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              Our story
            </p>
            <h2
              id="timeline-heading"
              className="font-display text-3xl font-semibold tracking-tight md:text-4xl"
            >
              The journey so far
            </h2>
          </div>

          <div className="relative">
            <div className="absolute bottom-2 left-[19px] top-2 w-px bg-tint/10" aria-hidden="true" />
            <ol className="space-y-8">
              {TIMELINE.map((event, i) => (
                <li key={i} className="relative pl-12">
                  <div
                    className="absolute left-[12px] top-1.5 h-[15px] w-[15px] rounded-full border-2 border-(--brand-accent) bg-(--bg-deep)"
                    aria-hidden="true"
                  />
                  <p className="mb-1 text-xs font-semibold text-(--brand-accent-text)">
                    {event.year}
                  </p>
                  <h3 className="mb-1 text-base font-semibold text-(--text-primary)">{event.title}</h3>
                  <p className="text-sm leading-relaxed text-(--text-secondary)">
                    {event.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
