import type { Metadata } from "next";
import { Lightbulb, Heart, Globe } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about the team behind Ascend and our mission to close the global skills gap.",
};

const values = [
  {
    icon: Lightbulb,
    title: "Learning that matters",
    description:
      "We believe every employee deserves development that's relevant, personalised, and measurable, not one-size-fits-all compliance modules.",
  },
  {
    icon: Heart,
    title: "People over process",
    description:
      "Skills data should serve people, not bureaucracy. We put learner autonomy at the heart of every product decision.",
  },
  {
    icon: Globe,
    title: "Accessible by default",
    description:
      "World-class learning tools shouldn't be gatekept behind enterprise contracts. We price fairly and build inclusively.",
  },
];

const team = [
  {
    name: "Sara Okonkwo",
    role: "CEO & Co-founder",
    bio: "Former Head of L&D at a global technology company. Scaled engineering onboarding for thousands of learners.",
    avatarColor: "var(--viz-green)",
  },
  {
    name: "Mateo Reyes",
    role: "CTO & Co-founder",
    bio: "Previously Staff Engineer on real-time collaboration infrastructure used by large creative teams.",
    avatarColor: "var(--viz-blue)",
  },
  {
    name: "Ananya Bose",
    role: "Head of Product",
    bio: "10 years of B2B SaaS product. Brought multiple learning analytics products from beta to enterprise rollout.",
    avatarColor: "var(--viz-amber)",
  },
  {
    name: "Luca Moretti",
    role: "Head of Design",
    bio: "Design systems veteran for enterprise education tools. Obsessed with making complex data legible.",
    avatarColor: "var(--viz-cyan)",
  },
];

export default function AboutPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="pt-24 pb-16 bg-(--bg-base)">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="emerald" className="mb-4">About Ascend</Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl leading-tight">
            We&apos;re on a mission to close<br />the global skills gap
          </h1>
          <p className="mt-5 text-lg text-(--text-secondary) leading-relaxed">
            Ascend was founded in 2023 by two engineers who grew frustrated
            watching talented teammates plateau, not because of lack of potential,
            but lack of a clear path forward.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-(--bg-elevated)" aria-labelledby="values-title">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 id="values-title" className="text-2xl font-bold text-(--text-primary) text-center mb-12">
            What we believe
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="panel p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-indigo-muted) mb-4">
                    <Icon className="h-5 w-5 text-(--brand-accent-text)" aria-hidden />
                  </div>
                  <h3 className="text-base font-semibold text-(--text-primary) mb-2">{v.title}</h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">{v.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-(--bg-base)" aria-labelledby="team-title">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 id="team-title" className="text-2xl font-bold text-(--text-primary) text-center mb-12">
            Leadership team
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2">
            {team.map((member) => (
              <li key={member.name} className="panel p-6 flex items-start gap-4">
                <Avatar
                  name={member.name}
                  color={member.avatarColor}
                  size="lg"
                />
                <div>
                  <p className="text-sm font-semibold text-(--text-primary)">{member.name}</p>
                  <p className="text-xs text-(--brand-accent-text) font-medium mb-2">{member.role}</p>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">{member.bio}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBanner />
    </SiteShell>
  );
}
