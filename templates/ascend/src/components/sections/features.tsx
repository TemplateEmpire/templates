/* Server Component — renders <RevealOnScroll>, <CardHighlighter>,
   <SpotlightCard>, <BorderGlow>, and <AmbientGlow> as Client Component
   boundaries. The static copy/data and section wrapper markup stay on
   the server so we don't ship the section's JSX through hydration —
   only the client islands hydrate. */
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import {
  Map,
  BookOpen,
  Award,
  BarChart3,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const features = [
  {
    icon: Map,
    title: "Skill gap mapping",
    description:
      "Automatically identify competency gaps across your workforce against role requirements and industry benchmarks.",
    accent: "emerald",
  },
  {
    icon: BookOpen,
    title: "Personalised learning paths",
    description:
      "AI-curated course sequences adapted to each learner's current skill level, role, and career goals.",
    accent: "blue",
  },
  {
    icon: Award,
    title: "Verified credentials",
    description:
      "Issue and verify shareable certificates for completed courses and demonstrated competencies.",
    accent: "emerald",
  },
  {
    icon: BarChart3,
    title: "L&D analytics",
    description:
      "Real-time dashboards showing completion rates, skill progression trends, and ROI on learning investment.",
    accent: "blue",
  },
  {
    icon: Users,
    title: "Team skill matrix",
    description:
      "Visual heatmap of your team's capabilities to support staffing, project assignments, and succession planning.",
    accent: "emerald",
  },
  {
    icon: Zap,
    title: "Course builder",
    description:
      "Create internal training content with a no-code builder: video, quizzes, exercises, and projects.",
    accent: "blue",
  },
];

export function Features() {
  return (
    <section className="cv-auto relative overflow-hidden bg-(--bg-base)" aria-labelledby="features-title" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      {/* WebGL ambient glow (dark) / CSS fallback (light) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="hidden dark:block h-full">
          <AmbientGlow centre={[0.5, 0.35]} radius={[0.7, 0.5]} intensity={0.12} />
        </div>
        <div className="dark:hidden">
          <div className="absolute top-1/4 left-1/3 h-[500px] w-[500px] rounded-full bg-(--brand-indigo)/[0.04] blur-[100px]" />
        </div>
      </div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <RevealOnScroll variant="fade-up" className="text-center max-w-2xl mx-auto mb-16">
          <h2
            id="features-title"
            className="text-3xl font-bold text-(--text-primary) sm:text-4xl"
          >
            Everything your L&D team needs
          </h2>
          <p className="mt-4 text-lg text-(--text-secondary)">
            From gap identification to credential issuance, Ascend covers
            the full learning lifecycle so you can stop piecing together tools.
          </p>
        </RevealOnScroll>

        {/* Grid — single RevealOnScroll wrapper around the grid, no per-item stagger. */}
        <CardHighlighter>
        <RevealOnScroll variant="fade-up" delayMs={100}>
        <ul
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            const isEmerald = feature.accent === "emerald";
            return (
              <li
                key={feature.title}
              >
                <BorderGlow glowColor="var(--brand-indigo)" borderRadius="0.75rem">
                <SpotlightCard
                  spotlightColor="var(--glow-spotlight-accent)"
                  className="card-highlighter-item panel p-6 hover:shadow-md transition-shadow duration-200 rounded-xl h-full"
                >
                  <div
                    className={cn(
                      "inline-flex h-10 w-10 items-center justify-center rounded-lg mb-4",
                      isEmerald
                        ? "bg-(--brand-indigo-muted) text-(--brand-accent-text)"
                        : "bg-(--brand-blue-muted) text-(--brand-blue)",
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="text-base font-semibold text-(--text-primary) mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">
                    {feature.description}
                  </p>
                </SpotlightCard>
                </BorderGlow>
              </li>
            );
          })}
        </ul>
        </RevealOnScroll>
        </CardHighlighter>
      </div>
    </section>
  );
}
