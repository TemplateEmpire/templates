import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";
import { CaseStudyCard } from "@/components/work/case-study-card";
import { CASE_STUDIES, SERVICES, type CaseStudyCategory } from "@/lib/site";

/*
 * Per-pillar detail pages. Each service (Brand / Digital / Motion) gets a
 * storytelling surface with philosophy, deliverables, and a filtered slice
 * of case studies. Zero new demo data — reuses SERVICES and CASE_STUDIES.
 *
 * Research v2 §9 — the 3-pillar taxonomy extended to its own route level.
 */

const PILLAR_COPY: Record<
  CaseStudyCategory,
  { philosophy: string; approach: string[] }
> = {
  brand: {
    philosophy:
      "A brand is a promise encoded into every surface. Our job is to write the promise with such precision that every subsequent decision (product, communications, hiring) becomes easier to make.",
    approach: [
      "We start with positioning. No marks until the words are right.",
      "Every identity ships with a verbal system: tone, lexicon, sentence shapes.",
      "Guidelines are written to be followed, not admired.",
    ],
  },
  digital: {
    philosophy:
      "Software is the surface where brand actually lives now. We design and build it end-to-end so nothing gets lost between intent and implementation. Strategy through engineering, one studio, one accountability.",
    approach: [
      "Research-led UX. We observe before we decide.",
      "Design and engineering in the same room. No handoff wall.",
      "Design systems treated as product, not deliverable.",
    ],
  },
  motion: {
    philosophy:
      "Motion is identity extended into time. A static mark declares; a moving one performs. We treat every frame as a branding decision: direction, pacing, and restraint matter more than effects.",
    approach: [
      "Direction-first. We storyboard before we animate.",
      "The technique serves the idea. Never the other way around.",
      "Delivery built for the platforms where attention actually lives.",
    ],
  },
};

function isCategory(value: string): value is CaseStudyCategory {
  return ["brand", "digital", "motion"].includes(value);
}

export function generateStaticParams() {
  return SERVICES.map((service) => ({ pillar: service.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pillar: string }>;
}): Promise<Metadata> {
  const { pillar } = await params;
  const service = SERVICES.find((s) => s.id === pillar);
  if (!service) return {};
  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${pillar}/` },
  };
}

export default async function ServicePillarPage({
  params,
}: {
  params: Promise<{ pillar: string }>;
}) {
  const { pillar } = await params;
  const service = SERVICES.find((s) => s.id === pillar);
  if (!service || !isCategory(pillar)) notFound();

  const copy = PILLAR_COPY[pillar];
  const relatedStudies = CASE_STUDIES.filter((s) => s.category === pillar);

  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        {/* Header */}
        <div className="mx-auto max-w-7xl px-5 md:px-8 mb-24 text-center md:text-left">
          <Link
            href="/services/"
            className="inline-flex items-center gap-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-[length:var(--fs-sm)] mb-10 transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            All services
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center md:items-end">
            <div className="md:col-span-2">
              <span
                className="text-[var(--accent-text)] font-[family-name:var(--font-display)] font-semibold"
                style={{ fontSize: "var(--fs-3xl)", letterSpacing: "var(--tracking-heading)" }}
                aria-hidden="true"
              >
                {service.number}
              </span>
            </div>
            <div className="md:col-span-10">
              <h1
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
                style={{
                  fontSize: "var(--fs-5xl)",
                  lineHeight: 0.95,
                  letterSpacing: "var(--tracking-display)",
                }}
              >
                {service.title}.
              </h1>
            </div>
          </div>
        </div>

        {/* Philosophy */}
        <section
          aria-labelledby="philosophy-heading"
          className="mx-auto max-w-4xl px-5 md:px-8 mb-20 text-center md:text-left"
        >
          <p
            className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-4"
            style={{ letterSpacing: "var(--tracking-label)" }}
          >
            Philosophy
          </p>
          <h2
            id="philosophy-heading"
            className="font-[family-name:var(--font-display)] text-[var(--text-primary)] mb-6"
            style={{
              fontSize: "var(--fs-2xl)",
              lineHeight: 1.15,
              letterSpacing: "var(--tracking-heading)",
              fontWeight: 500,
            }}
          >
            How we think about {service.title.toLowerCase()}.
          </h2>
          <p className="text-[var(--text-secondary)] text-[length:var(--fs-lg)] leading-relaxed">
            {copy.philosophy}
          </p>
        </section>

        {/* Approach */}
        <section
          aria-labelledby="approach-heading"
          className="mx-auto max-w-7xl px-5 md:px-8 mb-24"
        >
          <h2
            id="approach-heading"
            className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-2xl)] mb-10"
            style={{ letterSpacing: "var(--tracking-heading)" }}
          >
            How we work.
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-[var(--border-subtle)]">
            {copy.approach.map((item, i) => (
              <li
                key={i}
                className="border-b md:border-b-0 md:border-r border-[var(--border-subtle)] last:border-r-0 p-8"
              >
                <span
                  className="text-[var(--accent-text)] text-[length:var(--fs-xs)] uppercase mb-4 block"
                  style={{ letterSpacing: "var(--tracking-label)" }}
                >
                  0{i + 1}
                </span>
                <p className="text-[var(--text-primary)] text-[length:var(--fs-md)] leading-relaxed">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Deliverables */}
        <section
          aria-labelledby="deliverables-heading"
          className="bg-[var(--bg-deep)] py-20 mb-24"
        >
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <h2
              id="deliverables-heading"
              className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-2xl)] mb-10"
              style={{ letterSpacing: "var(--tracking-heading)" }}
            >
              What we deliver.
            </h2>
            <ul
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5"
            >
              {service.deliverables.map((d) => (
                <li
                  key={d}
                  className="text-[var(--text-primary)] text-[length:var(--fs-md)] flex items-baseline gap-3 pb-4 border-b border-[var(--border-subtle)]"
                >
                  <span
                    className="text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  >
                    -
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Related case studies */}
        {relatedStudies.length > 0 ? (
          <section
            aria-labelledby="related-heading"
            className="mx-auto max-w-7xl px-5 md:px-8 mb-24"
          >
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <h2
                id="related-heading"
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-2xl)]"
                style={{ letterSpacing: "var(--tracking-heading)" }}
              >
                Selected {service.title.toLowerCase()} work.
              </h2>
              <Link
                href={`/work/category/${pillar}/`}
                className="text-[var(--accent-text)] text-[length:var(--fs-sm)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1"
              >
                All {pillar} projects
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {relatedStudies.map((study) => (
                <CaseStudyCard key={study.slug} study={study} />
              ))}
            </div>
          </section>
        ) : null}

        {/* CTA */}
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="border-t border-[var(--border-subtle)] pt-16 flex flex-col sm:flex-row items-center sm:items-end sm:justify-between gap-6 text-center sm:text-left">
            <h2
              className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] max-w-xl"
              style={{
                fontSize: "var(--fs-3xl)",
                lineHeight: 0.95,
                letterSpacing: "var(--tracking-display)",
              }}
            >
              A {service.title.toLowerCase()} project in mind?
            </h2>
            <Magnetic strength={0.3} radius={140}>
              <Button asChild size="lg">
                <Link href="/contact/">
                  Start a project
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Button>
            </Magnetic>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
