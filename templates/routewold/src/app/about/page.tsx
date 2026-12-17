import type { Metadata } from "next";
import { Zap, Eye, Shield, Leaf } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { COMPANY_STATS, COMPANY_VALUES, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${SITE.name} is the logistics command centre built for modern fleet operators. Learn about our mission and team.`,
};

const ICON_MAP = { Zap, Eye, Shield, Leaf } as const;

export default function AboutPage() {
  return (
    <SiteShell>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {/* Hero */}
          <div className="text-center mb-20">
            <Badge variant="blue" className="inline-flex mb-5">
              Our mission
            </Badge>
            <h1
              className="font-bold text-balance text-[var(--text-primary)] mb-6"
              style={{ fontSize: "var(--fs-5xl)" }}
            >
              Logistics intelligence,
              <br />
              <span className="text-[var(--accent-text)]">
                built for operators.
              </span>
            </h1>
            <p
              className="text-[var(--text-secondary)] max-w-2xl mx-auto text-pretty"
              style={{ fontSize: "var(--fs-lg)" }}
            >
              {SITE.name} was founded by a team of logistics engineers who
              spent years building custom tracking tools for large 3PLs. We saw
              how much time was lost to bad data and fragmented visibility, so
              we built the platform we always wished existed.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--border-subtle)] mb-20">
            {COMPANY_STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center gap-1 bg-[var(--bg-surface)] px-6 py-8"
              >
                <span
                  className="font-bold text-[var(--text-primary)]"
                  style={{ fontSize: "var(--fs-3xl)" }}
                >
                  {stat.value}
                </span>
                <span className="text-xs text-[var(--text-tertiary)] text-center">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          {/* Values */}
          <div className="mb-20">
            <h2
              className="font-bold text-[var(--text-primary)] text-center mb-10"
              style={{ fontSize: "var(--fs-3xl)" }}
            >
              What we stand for
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {COMPANY_VALUES.map((val) => {
                const Icon = ICON_MAP[val.icon as keyof typeof ICON_MAP];
                return (
                  <div
                    key={val.title}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                  >
                    <div className="size-10 rounded-lg bg-[var(--accent-subtle)] flex items-center justify-center mb-4">
                      {Icon && (
                        <Icon
                          className="size-5 text-[var(--accent-text)]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <h3 className="font-semibold text-[var(--text-primary)] mb-2">
                      {val.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Team */}
          <div>
            <h2
              className="font-bold text-[var(--text-primary)] text-center mb-10"
              style={{ fontSize: "var(--fs-3xl)" }}
            >
              Leadership team
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
              {[
                {
                  name: "Lena Koch",
                  role: "CEO & Co-founder",
                  initials: "LK",
                  bio: "Former Head of Logistics at a FTSE 100 retailer. 15 years building supply chain systems.",
                },
                {
                  name: "Ravi Subramaniam",
                  role: "CTO & Co-founder",
                  initials: "RS",
                  bio: "Built large-scale mapping and routing systems at a global logistics platform for a decade before co-founding the company.",
                },
                {
                  name: "Anya Petrov",
                  role: "VP of Product",
                  initials: "AP",
                  bio: "Built fleet products at two logistics startups before co-founding the company.",
                },
                {
                  name: "David Osei",
                  role: "VP of Engineering",
                  initials: "DO",
                  bio: "15 years of distributed systems architecture for high-throughput data platforms.",
                },
              ].map((p) => (
                <div
                  key={p.name}
                  className="flex flex-col items-center text-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                >
                  <Avatar size="lg">{p.initials}</Avatar>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {p.name}
                    </p>
                    <p className="text-xs text-[var(--accent-text)] mb-2">
                      {p.role}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {p.bio}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
