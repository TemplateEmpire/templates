"use client";

/* Entry animations migrated from `motion.*` to CSS `animate-fade-up` utilities
   (see globals.css). Still a Client Component because it uses GSAP-backed
   hooks (`useSplitReveal`, `useParallaxLayers`) which must mount on the
   browser. The previous `initial={false} + animate={...}` motion pattern
   rendered with no visible entry — the CSS conversion is intentional and
   adds the fade-up entry that matches the rest of the marketing
   surface. Reduced-motion is handled by the `@media (prefers-reduced-motion:
   reduce)` rule that disables `.animate-fade-up`. */

import Link from "next/link";
import { ArrowRight, Sparkles, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useSplitReveal, useParallaxLayers } from "@/lib/gsap-toolkit";
import { TextScramble } from "@/components/ui/text-scramble";
import { RisingLinesBg } from "@/components/ui/rising-lines-bg";
import { HeroSkillRings } from "./hero-skill-rings";

const stats = [
  { label: "Learners on Growth", value: 250, suffix: "", icon: Users },
  { label: "Skill levels", value: 4, suffix: "", icon: TrendingUp },
  { label: "Free trial days", value: 14, suffix: "", icon: Sparkles },
];

const sampleSkills = [
  { name: "Python", level: 72 },
  { name: "Data Analysis", level: 58 },
  { name: "Leadership", level: 85 },
  { name: "Cloud Architecture", level: 41 },
];

export function Hero() {
  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.07,
    duration: 0.6,
  });

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: ".parallax-bg-orb", speed: -0.12 },
      { selector: ".parallax-fg-content", speed: -0.05 },
    ],
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="relative overflow-hidden bg-(--bg-base) pt-24 pb-16"
    >
      {/* Rising lines background */}
      <RisingLinesBg className="absolute inset-0 opacity-[0.10]" />

      {/* Background glows: parallax layer, faded out so the section has no hard edge */}
      <div
        className="pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,black_55%,transparent)]"
        aria-hidden
      >
        <div
          className="parallax-bg-orb pointer-events-none absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full opacity-10 blur-3xl"
          style={{ background: "var(--brand-indigo)" }}
        />
        <div
          className="parallax-bg-orb pointer-events-none absolute -bottom-20 -left-20 h-[400px] w-[400px] rounded-full opacity-8 blur-3xl"
          style={{ background: "var(--brand-blue)" }}
        />
      </div>

      <div className="parallax-fg-content relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          {/* Left — copy */}
          <div className="animate-fade-up">
            <Badge variant="emerald" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" aria-hidden />
              AI-powered reskilling
            </Badge>

            {/* Headline — useSplitReveal */}
            <h1
              ref={headlineRef as React.RefObject<HTMLHeadingElement>}
              className="text-4xl font-bold leading-tight tracking-tight text-(--text-primary) sm:text-5xl lg:text-6xl"
            >
              Close the skills gap. Accelerate your team.
            </h1>

            <p className="mt-5 max-w-lg text-lg text-(--text-secondary) leading-relaxed">
              Ascend maps your team&apos;s competencies, identifies gaps, and
              delivers personalised learning paths, so every employee grows
              in the right direction.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="lg">
                  <Link href="/register/">
                    Start free trial
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/dashboard/">View live demo</Link>
              </Button>
            </div>

            {/* Social proof bar */}
            <p className="mt-6 text-sm text-(--text-tertiary)">
              No credit card required · 14-day free trial · Cancel anytime
            </p>
          </div>

          {/* Right — skill card preview */}
          <div
            className="animate-fade-up panel p-6"
            style={{ animationDelay: '120ms' }}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-sm font-semibold text-(--text-primary)">
                  Team Skill Overview
                </p>
                <p className="text-xs text-(--text-tertiary)">
                  Engineering department · Q3 2025
                </p>
              </div>
              <Badge variant="active">Live</Badge>
            </div>

            <div className="space-y-4">
              {sampleSkills.map((skill, i) => (
                <div
                  key={skill.name}
                  className="animate-fade-up"
                  style={{ animationDelay: `${280 + i * 70}ms` }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-(--text-primary)">
                      {skill.name}
                    </span>
                    <span className="text-xs font-semibold text-(--brand-accent-text)">
                      {skill.level}%
                    </span>
                  </div>
                  <Progress value={skill.level} variant="emerald" size="sm" />
                </div>
              ))}
            </div>

            {/* Animated skill rings */}
            <HeroSkillRings />

            {/* Stats row */}
            <div className="mt-6 grid grid-cols-3 gap-4 pt-5 border-t border-(--border-default)">
              {stats.map(({ label, value, suffix, icon: Icon }) => (
                <div key={label} className="text-center">
                  <div className="flex justify-center mb-1">
                    <Icon
                      className="h-4 w-4 text-(--brand-accent-text)"
                      aria-hidden
                    />
                  </div>
                  <p className="text-base font-bold text-(--text-primary)">
                    <TextScramble charset="numbers" speed={30}>
                      {`${value.toLocaleString("en-US")}${suffix}`}
                    </TextScramble>
                  </p>
                  <p className="text-[10px] text-(--text-tertiary) leading-tight">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
