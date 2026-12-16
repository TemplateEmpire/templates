import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CASE_STUDIES, SITE } from "@/lib/site";

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = CASE_STUDIES.find((s) => s.slug === slug);
  if (!study) return {};
  return {
    title: study.title,
    description: study.excerpt,
    alternates: { canonical: `/work/${slug}/` },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = CASE_STUDIES.find((s) => s.slug === slug);

  if (!study) notFound();

  const studyIndex = CASE_STUDIES.indexOf(study);
  const nextStudy = CASE_STUDIES[studyIndex + 1] ?? CASE_STUDIES[0];

  // Research v2 §13 — CreativeWork JSON-LD for rich result eligibility.
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: study.title,
    headline: study.title,
    description: study.excerpt,
    creator: { "@type": "Organization", name: SITE.name, url: SITE.url },
    about: study.tagline,
    datePublished: `${study.year}-01-01`,
    keywords: study.tags.join(", "),
    url: `${SITE.url}/work/${study.slug}/`,
  };

  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <article className="pt-28 pb-[var(--spacing-section)]">
        {/* Hero */}
        <div
          className="relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${study.gradientFrom} 0%, ${study.gradientTo} 100%)`,
          }}
        >
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              backgroundImage: `radial-gradient(${study.accentColor.replace(")", " / 0.12)")} 1px, transparent 1px)`,
              backgroundSize: "32px 32px",
            }}
          />
          <div className="relative mx-auto max-w-7xl px-5 md:px-8 py-20">
            <Link
              href="/work/"
              className="inline-flex items-center gap-2 text-white/60 hover:text-white text-[length:var(--fs-sm)] mb-10 transition-colors"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              All work
            </Link>

            <div className="flex flex-col gap-4 max-w-3xl items-center md:items-start text-center md:text-left mx-auto md:mx-0">
              <div className="flex items-center gap-3">
                <div
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold"
                  style={{ backgroundColor: study.accentColor, color: "var(--accent-foreground)" }}
                  aria-hidden="true"
                >
                  {study.client.slice(0, 2).toUpperCase()}
                </div>
                <span className="text-white/70 text-[length:var(--fs-sm)]">
                  {study.client} · {study.year}
                </span>
              </div>

              <p
                className="text-white/60 text-[length:var(--fs-sm)] uppercase"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                {study.tagline}
              </p>

              <h1
                className="font-[family-name:var(--font-display)] font-semibold text-white"
                style={{
                  color: "white", // the hero is dark in both themes
                  fontSize: "var(--fs-4xl)",
                  lineHeight: 1.0,
                  letterSpacing: "var(--tracking-display)",
                }}
              >
                {study.title}
              </h1>

              <p className="text-white/70 text-[length:var(--fs-lg)] max-w-2xl leading-relaxed">
                {study.excerpt}
              </p>

              <div className="flex flex-wrap gap-2 mt-2">
                {study.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-white/60 border-white/20 bg-white/5">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="bg-[var(--bg-base)] border-b border-[var(--border-subtle)]">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <dl className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[var(--border-subtle)]">
              {study.metrics.map((metric) => (
                <div key={metric.label} className="px-6 py-8 flex flex-col gap-1">
                  <dt className="text-[var(--text-secondary)] text-[length:var(--fs-sm)]">
                    {metric.label}
                  </dt>
                  <dd
                    className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)]"
                    style={{ fontSize: "var(--fs-2xl)", color: study.accentColor }}
                  >
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Body nine-section case study anatomy */}
        <div className="mx-auto max-w-3xl px-5 md:px-8 mt-16">
          <div className="flex flex-col gap-16">
            <section aria-labelledby="brief-heading">
              <p
                className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-3"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                The brief
              </p>
              <h2
                id="brief-heading"
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-xl)] mb-5"
                style={{ letterSpacing: "var(--tracking-heading)" }}
              >
                Where we started.
              </h2>
              <p className="text-[var(--text-secondary)] text-[length:var(--fs-md)] leading-relaxed">
                {study.brief}
              </p>
            </section>

            <section aria-labelledby="strategy-heading">
              <p
                className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-3"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                The strategy
              </p>
              <h2
                id="strategy-heading"
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-xl)] mb-5"
                style={{ letterSpacing: "var(--tracking-heading)" }}
              >
                A concept-led direction.
              </h2>
              <p className="text-[var(--text-secondary)] text-[length:var(--fs-md)] leading-relaxed">
                {study.strategy}
              </p>
            </section>

            <section aria-labelledby="identity-heading">
              <p
                className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-3"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                The identity
              </p>
              <h2
                id="identity-heading"
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-xl)] mb-5"
                style={{ letterSpacing: "var(--tracking-heading)" }}
              >
                What we built.
              </h2>
              <p className="text-[var(--text-secondary)] text-[length:var(--fs-md)] leading-relaxed">
                {study.identity}
              </p>
            </section>

            {/* Deliverables */}
            <section
              aria-labelledby="deliverables-heading"
              className="border-t border-[var(--border-subtle)] pt-10"
            >
              <h3
                id="deliverables-heading"
                className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-5"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                Deliverables
              </h3>
              <ul className="flex flex-col gap-2">
                {study.deliverablesList.map((item) => (
                  <li
                    key={item}
                    className="text-[var(--text-primary)] text-[length:var(--fs-md)] flex items-baseline gap-3"
                  >
                    <span
                      className="text-[var(--accent)] shrink-0"
                      aria-hidden="true"
                    >
                      -
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Testimonial — display-scale blockquote */}
            {study.testimonial ? (
              <figure className="border-t border-[var(--border-subtle)] pt-10">
                <blockquote
                  className="font-[family-name:var(--font-display)] text-[var(--text-primary)]"
                  style={{
                    fontSize: "var(--fs-2xl)",
                    lineHeight: 1.15,
                    letterSpacing: "var(--tracking-heading)",
                    fontWeight: 500,
                  }}
                >
                  &ldquo;{study.testimonial.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 text-[var(--text-tertiary)] text-[length:var(--fs-sm)]">
                  <span className="text-[var(--text-secondary)]">
                    {study.testimonial.author}
                  </span>{" "}
                  - {study.testimonial.role}
                </figcaption>
              </figure>
            ) : null}

            {/* Services */}
            <div className="border-t border-[var(--border-subtle)] pt-8">
              <h3
                className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-4"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                Services
              </h3>
              <div className="flex flex-wrap gap-2">
                {study.services.map((s) => (
                  <Badge key={s} variant="default">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Next project */}
        <div className="mx-auto max-w-7xl px-5 md:px-8 mt-24 pt-12 border-t border-[var(--border-subtle)]">
          <p className="text-[var(--text-tertiary)] text-[length:var(--fs-sm)] mb-4">
            Next project
          </p>
          <div className="flex items-center justify-between gap-6">
            <div>
              <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] mb-1">
                {nextStudy.client}
              </p>
              <h3
                className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)]"
                style={{ fontSize: "var(--fs-2xl)", letterSpacing: "-0.03em" }}
              >
                {nextStudy.title}
              </h3>
            </div>
            <Button asChild variant="outline" size="lg">
              <Link href={`/work/${nextStudy.slug}/`}>
                View project
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
