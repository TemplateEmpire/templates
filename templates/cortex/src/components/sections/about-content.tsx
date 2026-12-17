import { SpotlightCard } from "@/components/ui/spotlight-card";
import { SplitHeading } from "@/components/ui/split-heading";
import { AmbientOrbLazy } from "@/components/ui/ambient-orb-lazy";

const TEAM = [
  {
    name: "Maya Patel",
    role: "Co-founder & CEO",
    bio: "Previously led AI infrastructure for a large-scale data platform. 10 years building distributed systems.",
  },
  {
    name: "James Okonkwo",
    role: "Co-founder & CTO",
    bio: "Former ML safety researcher focused on interpretability for agentic systems.",
  },
  {
    name: "Sofia Chen",
    role: "Head of Product",
    bio: "Previously PM for developer infrastructure products. Passionate about developer experience and AI tooling.",
  },
  {
    name: "Ryo Tanaka",
    role: "Lead Engineer",
    bio: "Open-source contributor in the agent orchestration space. Obsessed with real-time graph visualisation.",
  },
] as const;

const VALUES = [
  { title: "Radical transparency", body: "Every action an agent takes should be explainable. We build observability in from the ground up." },
  { title: "Human as governor", body: "Agents are powerful tools, not autonomous actors. Humans must always be able to inspect, override, and govern." },
  { title: "Developer first", body: "If the API isn't delightful to use, we haven't done our job. DX is a feature, not a footnote." },
] as const;

export function AboutContent() {
  return (
    <div className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Mission */}
      <div className="max-w-3xl mx-auto text-center mb-20 relative animate-fade-up">
        {/* Ambient orb behind mission */}
        <div
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[400px] h-[300px] z-0"
          aria-hidden="true"
        >
          <AmbientOrbLazy />
        </div>
        <div className="relative">
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-4">
            About Cortex
          </p>
          <SplitHeading
            type="words"
            className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary) mb-6"
          >
            AI agents are powerful. Ungoverned, they&apos;re a liability.
          </SplitHeading>
          <p className="text-lg text-(--text-secondary) leading-relaxed">
            We started Cortex after watching teams spend months debugging silent
            agent failures, unaudited tool calls, and unexplainable outputs. We
            believe every production AI system deserves a control tower, and so
            we built one.
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-20">
        {VALUES.map(({ title, body }, i) => (
          <div
            key={title}
            className="animate-fade-up transition-transform duration-200 hover:-translate-y-[3px]"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <SpotlightCard
              spotlightColor="var(--glow-soft)"
              className="panel p-6 h-full"
            >
              <div
                className="w-8 h-1 rounded-full bg-(--brand-violet) mb-4 origin-left animate-fade-in"
                style={{ animationDelay: `${200 + i * 100}ms` }}
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-(--text-primary) mb-2">{title}</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">{body}</p>
            </SpotlightCard>
          </div>
        ))}
      </div>

      {/* Team */}
      <div className="mb-20">
        <h2 className="text-xl font-bold text-(--text-primary) text-center mb-8 animate-fade-up">
          Meet the team
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TEAM.map(({ name, role, bio }, i) => (
            <div
              key={name}
              className="animate-fade-up transition-transform duration-200 hover:-translate-y-[3px]"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <SpotlightCard
                spotlightColor="var(--glow-faint)"
                className="panel p-5 h-full"
              >
                <div
                  className="w-12 h-12 rounded-full bg-(--bg-elevated) border border-(--brand-violet) mb-4 flex items-center justify-center text-sm font-bold text-(--brand-violet) animate-scale-in"
                  style={{ animationDelay: `${100 + i * 100}ms` }}
                  aria-hidden="true"
                >
                  {name.split(" ").map((n) => n[0]).join("")}
                </div>
                <p className="text-sm font-semibold text-(--text-primary)">{name}</p>
                <p className="text-xs text-(--brand-violet) font-mono mb-2">{role}</p>
                <p className="text-xs text-(--text-secondary) leading-relaxed">{bio}</p>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
