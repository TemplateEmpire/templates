import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Join the Crewholt team. We're building the people platform that HR teams actually want to use.",
};

const OPENINGS = [
  { title: "Senior Frontend Engineer", team: "Engineering", location: "Remote (US/EU)", type: "Full-time" },
  { title: "Staff Backend Engineer", team: "Engineering", location: "San Francisco, CA", type: "Full-time" },
  { title: "Product Designer", team: "Design", location: "Remote (US/EU)", type: "Full-time" },
  { title: "Customer Success Manager", team: "Sales", location: "New York, NY", type: "Full-time" },
  { title: "Technical Writer", team: "Product", location: "Remote (Anywhere)", type: "Full-time" },
  { title: "Growth Marketing Manager", team: "Marketing", location: "London, UK", type: "Full-time" },
];

const PERKS = [
  "Competitive salary + equity",
  "100% remote-friendly",
  "Unlimited PTO (yes, we actually use it)",
  "Premium health, dental, and vision",
  "$2,000/year learning budget",
  "Home office stipend",
];

export default function CareersPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-16">
            <Badge variant="default" className="mb-5">
              We&apos;re hiring
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Build the future of HR with us
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              We&apos;re a small, product-obsessed team building the people
              platform that HR teams actually want to use.
            </p>
          </PageEntrance>

          {/* Perks */}
          <section className="mb-16" aria-labelledby="perks-heading">
            <h2
              id="perks-heading"
              className="font-bold text-(--text-primary) mb-6 text-center"
              style={{ fontSize: "var(--step-2)" }}
            >
              Why Crewholt
            </h2>
            <ScrollReveal
              staggerClass="sr-perk"
              className="grid grid-cols-2 sm:grid-cols-3 gap-3"
            >
              {PERKS.map((perk) => (
                <div
                  key={perk}
                  className="sr-perk panel-filled p-4 text-sm text-(--text-secondary) text-center"
                  style={{ opacity: 0 }}
                >
                  {perk}
                </div>
              ))}
            </ScrollReveal>
          </section>

          {/* Openings */}
          <section aria-labelledby="openings-heading">
            <h2
              id="openings-heading"
              className="font-bold text-(--text-primary) mb-6 text-center"
              style={{ fontSize: "var(--step-2)" }}
            >
              Open positions
            </h2>
            <ScrollReveal staggerClass="sr-job" className="flex flex-col gap-3">
              {OPENINGS.map((job) => (
                <Link
                  key={job.title}
                  href="/contact/"
                  className="sr-job panel flex items-center justify-between p-5 hover:border-(--border-hover) hover:shadow-sm transition-all group"
                  style={{ opacity: 0 }}
                >
                  <div>
                    <h3 className="font-semibold text-(--text-primary) text-sm group-hover:text-(--brand-rose) transition-colors">
                      {job.title}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <Badge variant="default">{job.team}</Badge>
                      <span className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {job.location}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-(--text-tertiary) group-hover:text-(--brand-rose) transition-colors shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </ScrollReveal>
          </section>

          <div className="mt-12 text-center">
            <p className="text-sm text-(--text-secondary) mb-4">
              Don&apos;t see your role?
            </p>
            <Button variant="secondary" asChild>
              <Link href="/contact/">Send us your CV</Link>
            </Button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
