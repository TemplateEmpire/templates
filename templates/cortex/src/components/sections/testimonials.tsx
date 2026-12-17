import { SpotlightCard } from "@/components/ui/spotlight-card";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const TESTIMONIALS = [
  {
    quote:
      "Cortex gave us complete visibility into our agent fleet. We caught a hallucination cascade in production within seconds, before any of it reached a customer.",
    name: "Sarah Lin",
    title: "VP of Engineering",
    company: "Northbeam",
  },
  {
    quote:
      "The approval gates are a game changer. Our compliance team went from blocking AI projects to championing them, because every agent action is auditable.",
    name: "David Müller",
    title: "Head of Compliance",
    company: "Helio Labs",
  },
  {
    quote:
      "We went from debugging agent failures for days to resolving them in minutes. The reasoning trace logs are the single best debugging tool I've used.",
    name: "Aisha Khan",
    title: "Staff Engineer",
    company: "Gravity",
  },
];

export function Testimonials() {
  return (
    <section className="cv-auto py-[clamp(5rem,8vh,7rem)] bg-(--bg-panel)">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center mb-14">
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
            Sample testimonials
          </p>
          <h2 className="text-[clamp(1.8rem,3.5vw,2.8rem)] font-bold tracking-tight text-(--text-primary)">
            What teams could say</h2>
          <p className="mt-4 text-sm text-(--text-secondary)">
            These people and companies are invented. Replace them with real quotes before you launch.
          </p>
        </RevealOnScroll>

        <RevealOnScroll variant="fade-up" delayMs={100} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TESTIMONIALS.map(({ quote, name, title, company }) => (
            <div key={name}>
              <SpotlightCard
                spotlightColor="var(--glow-faint)"
                className="panel p-6 h-full flex flex-col"
              >
                <blockquote className="text-sm text-(--text-secondary) leading-relaxed flex-1">
                  &ldquo;{quote}&rdquo;
                </blockquote>
                <div className="mt-5 pt-4 border-t border-(--border-default) flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-(--bg-elevated) border border-(--border-accent) flex items-center justify-center text-xs font-bold text-(--brand-violet)">
                    {name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-(--text-primary)">{name}</p>
                    <p className="text-[11px] text-(--text-tertiary)">
                      {title}, {company}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          ))}
        </RevealOnScroll>
      </div>
    </section>
  );
}
