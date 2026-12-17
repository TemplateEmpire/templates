import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "About",
  description:
    "We're building the people platform that HR teams actually want to use. Meet the team behind Crewholt.",
};

const TEAM = [
  {
    name: "Priya Nair",
    role: "CEO & Co-founder",
    bio: "Former Head of People at two high-growth companies. Built Crewholt after spending too many hours in spreadsheets.",
    initials: "PN",
    color: "var(--viz-indigo)",
  },
  {
    name: "James Erikson",
    role: "CTO & Co-founder",
    bio: "Previously Staff Engineer on enterprise workforce systems. Believes great tooling changes how teams work.",
    initials: "JE",
    color: "var(--brand-coral)",
  },
  {
    name: "Aiko Tanaka",
    role: "Head of Design",
    bio: "Designed collaborative planning and people-ops tools before joining Crewholt. Makes complexity feel simple.",
    initials: "AT",
    color: "var(--viz-green)",
  },
];

const VALUES = [
  {
    title: "People first",
    desc: "Every product decision starts with the people who will use it: managers, employees, and HR teams alike.",
  },
  {
    title: "Radical clarity",
    desc: "HR data should be easy to understand, not buried in dashboards. We build for insight, not reports.",
  },
  {
    title: "Privacy by design",
    desc: "Employee data is sensitive. We store the minimum, encrypt everything, and never sell your data.",
  },
  {
    title: "Speed matters",
    desc: "HR teams move fast. Crewholt loads in under a second and never gets in your way.",
  },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <div className="pt-28 pb-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          {/* Hero */}
          <PageEntrance className="text-center mb-20">
            <Badge variant="rose" className="mb-5">Our story</Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Built by HR people,
              <br />
              for HR people
            </h1>
            <p
              className="mt-6 text-(--text-secondary) max-w-2xl mx-auto leading-relaxed"
              style={{ fontSize: "var(--step-1)" }}
            >
              We started Crewholt because we were tired of watching talented HR
              teams drown in spreadsheets, email threads, and tools that
              weren&apos;t built for them. We believe people operations deserves
              software as good as any other function in the business.
            </p>
          </PageEntrance>

          {/* Values */}
          <section className="mb-20" aria-labelledby="values-heading">
            <h2
              id="values-heading"
              className="font-bold text-(--text-primary) mb-8 text-center"
              style={{ fontSize: "var(--step-3)" }}
            >
              What we believe
            </h2>
            <ScrollReveal staggerClass="sr-value" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {VALUES.map((v) => (
                <div key={v.title} className="sr-value panel p-5" style={{ opacity: 0 }}>
                  <h3 className="font-semibold text-(--text-primary) mb-2">
                    {v.title}
                  </h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              ))}
            </ScrollReveal>
          </section>

          {/* Team */}
          <section aria-labelledby="team-heading">
            <h2
              id="team-heading"
              className="font-bold text-(--text-primary) mb-8 text-center"
              style={{ fontSize: "var(--step-3)" }}
            >
              Meet the founders
            </h2>
            {/* Founder cards lift — larger 80px avatar, gradient-filled
                disc, dotted brand ring, brand-glow shadow. Differentiates
                from the standard 14×14 initials-circle used on every other
                avatar surface in the kit. */}
            <ScrollReveal staggerClass="sr-member" className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {TEAM.map((member) => (
                <div
                  key={member.name}
                  className="sr-member panel p-6 text-center"
                  style={{ opacity: 0 }}
                >
                  <span
                    className="relative mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full text-xl font-bold text-(--bg-deep) shadow-[0_0_0_1px_var(--bg-base),_0_0_24px_-6px_var(--brand-rose-glow)]"
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${member.color}, color-mix(in oklch, ${member.color} 65%, var(--brand-rose)))`,
                    }}
                    aria-hidden="true"
                  >
                    {/* Dotted brand ring */}
                    <span
                      className="absolute -inset-1.5 rounded-full border border-dashed border-(--brand-rose)/35"
                      aria-hidden="true"
                    />
                    {member.initials}
                  </span>
                  <h3 className="font-semibold text-base text-(--text-primary)">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium uppercase tracking-wider text-(--brand-rose) mt-1">
                    {member.role}
                  </p>
                  <p className="text-xs text-(--text-secondary) mt-3 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              ))}
            </ScrollReveal>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
