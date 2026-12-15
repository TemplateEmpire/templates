/* DEMO_CONTENT
 * Sample about-page content for demonstration purposes.
 * Replace all text, team members, and company details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import { Trophy, Crown, Shield, Globe, Users, Radio } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

const VALUES = [
  { icon: Trophy,  title: "Competition first",       description: "Every product decision starts with: does this make the competition better? Faster brackets, fairer rules, sharper analytics." },
  { icon: Shield,  title: "Anti-cheat by default",   description: "Cheaters poison every league. We bake integrity tooling (match-fixing detection, smurf flagging, dispute audit logs) into every plan." },
  { icon: Crown,   title: "Community over hype",     description: "We exist because of grassroots organisers running scrim nights and Saturday cups. The pro circuit is downstream of community trust." },
  { icon: Globe,   title: "Borderless by design",    description: "Tournaments span timezones, languages, and currencies. The platform respects every region, never assumes US/EU defaults." },
  { icon: Users,   title: "Players ↔ organisers",    description: "Every feature gets reviewed by both sides. A bracket organisers love but players hate is a bad bracket." },
  { icon: Radio,   title: "Broadcast as a feature",  description: "The bracket is the show. Stream embeds, caster overlays, and scoreboard graphics ship together, never as an afterthought." },
];

const TEAM = [
  { name: "Marcus Reid", role: "CEO & Co-founder",           bio: "Former pro player turned tournament organiser. Ran a 12-region circuit before getting tired of spreadsheets and building Rift." },
  { name: "Yuki Tanaka", role: "CTO & Co-founder",           bio: "Distributed-systems engineer with a side-quest in fighting-game tournament software. Believes brackets are the most under-engineered UI in software." },
  { name: "Sarah Okafor", role: "VP of Product",             bio: "League commissioner for 8 years before joining Rift. Has watched every form of bad tournament UX in the wild and is making sure none of it ships here." },
  { name: "Alex Rivera",  role: "Head of Esports Operations",bio: "Six-time championship caster. Bridges the gap between platform features and what casters / production crews actually need on a live show." },
  { name: "Priya Sharma", role: "Head of Engineering",       bio: "Realtime-systems specialist. Owns the bracket engine, live-scoring pipeline, and stream-embed infrastructure." },
  { name: "David Park",   role: "Head of Community",         bio: "Grew a 50,000-member fighting-game Discord. Now runs the Rift grassroots programme + Discord, talking to organisers daily." },
];

const TIMELINE = [
  { year: "2023", title: "The first scrim",            description: "Marcus and Yuki run a friends-only weekend cup. The bracket lives in a Google Sheet. Three teams drop because their match times are wrong." },
  { year: "2023", title: "Rift v0.1 (private)",        description: "First bracket engine ships with a scratch UI. Used to run a 16-team summer LAN, zero spreadsheets, zero schedule errors." },
  { year: "2024", title: "Public beta",                description: "Launched the Community tier free. 200 organisers join the first month. First sponsor-branded tournament runs in week 3." },
  { year: "2024", title: "Stream Hub + caster overlays",description: "Twitch / YouTube / Kick embed lands. Caster overlay assets follow. First caster guild adopts the platform end-to-end." },
  { year: "2025", title: "Pro League tier",            description: "International circuits start running their entire season on Rift. White-label streaming + dedicated CSM ship. First $100K prize pool managed." },
  { year: "2026", title: "500K monthly players",       description: "Cleared half a million monthly active players, $2M+ prize pool managed, 80+ countries represented. The grassroots and the pro circuit are now on the same platform." },
];

export default function AboutPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            About {SITE_CONFIG.name}
          </p>
          <h1 className="mb-6 font-display text-4xl font-semibold uppercase tracking-tight md:text-6xl">
            Level the playing field for competitive gaming.
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            {SITE_CONFIG.name} was founded by tournament organisers who got tired of running brackets in spreadsheets. We&apos;re building the platform that grassroots leagues and pro circuits both deserve, fast brackets, fair rules, and broadcast graphics that don&apos;t look like 2010.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">Our mission</p>
            <h2 className="mb-4 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              The bracket platform competitive gaming actually deserves.
            </h2>
            <p className="mb-4 text-muted-foreground leading-relaxed">
              For too long, esports tournament software has been spreadsheets, abandoned forums, and tools built for a single game. {SITE_CONFIG.name} is the unified bracket platform, game-agnostic, broadcast-ready, and run by people who&apos;ve organised their own events for a decade.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              From scrim night to championship final: we ship the platform. You bring the competition.
            </p>
          </div>
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-(--brand-accent)/20 bg-(--bg-surface)">
              <div className="absolute inset-0 bg-gradient-to-br from-(--brand-accent)/15 to-transparent" />
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mb-3 font-display text-6xl font-bold text-(--brand-accent) tabular-nums">500K+</div>
                  <p className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Players competing on {SITE_CONFIG.name}</p>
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
                className="group rounded-2xl border border-white/8 bg-(--bg-surface) p-6 transition-all duration-300 hover:border-white/15 hover:shadow-[0_0_40px_var(--brand-glow)] animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 shadow-[0_0_20px_var(--brand-glow)]">
                  <value.icon className="h-5 w-5 text-(--brand-accent)" strokeWidth={1.5} />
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
              A team of experienced engineers, designers, and product leaders.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((person, i) => (
              <div
                key={person.name}
                className="group flex flex-col items-center rounded-2xl border border-white/8 bg-(--bg-surface) p-6 text-center transition-all duration-300 hover:border-white/15 animate-enter"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="mb-4 h-20 w-20 overflow-hidden rounded-full border border-white/10 bg-(--bg-elevated)">
                  <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-(--brand-accent)">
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
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-white/10" aria-hidden="true" />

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
