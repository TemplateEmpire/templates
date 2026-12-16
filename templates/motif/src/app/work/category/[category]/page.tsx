import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { WorkGrid } from "@/components/work/work-grid";
import { CASE_STUDIES, type CaseStudyCategory } from "@/lib/site";

/*
 * Category filter routes — shareable URLs for the three work pillars.
 * Mirrors the in-page filter chips on `/work` so the filtered views
 * can be linked, bookmarked, and indexed.
 */

const CATEGORIES: CaseStudyCategory[] = ["brand", "digital", "motion"];

const CATEGORY_COPY: Record<
  CaseStudyCategory,
  { title: string; intro: string }
> = {
  brand: {
    title: "Brand",
    intro:
      "Identity systems, naming, and verbal identity. Work that defines how a company is understood before it is described.",
  },
  digital: {
    title: "Digital",
    intro:
      "Product, platform, and design-system work. Engineered and designed by the same team, handoff-free.",
  },
  motion: {
    title: "Motion",
    intro:
      "Film, animation, and campaign work. Direction-led, rigorously executed, built for where attention actually lives.",
  },
};

function isCategory(value: string): value is CaseStudyCategory {
  return (CATEGORIES as string[]).includes(value);
}

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return {};
  const copy = CATEGORY_COPY[category];
  return {
    title: `${copy.title} work`,
    description: copy.intro,
  };
}

export default async function WorkCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  const copy = CATEGORY_COPY[category];
  const count = CASE_STUDIES.filter((s) => s.category === category).length;

  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Link
            href="/work/"
            className="inline-flex items-center gap-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-[length:var(--fs-sm)] mb-10 transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            All work
          </Link>

          <div className="mb-16 max-w-3xl text-center md:text-left mx-auto md:mx-0">
            <span
              className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              {count} {count === 1 ? "project" : "projects"}
            </span>
            <h1
              className="mt-3 font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
              style={{
                fontSize: "var(--fs-4xl)",
                lineHeight: 0.95,
                letterSpacing: "var(--tracking-display)",
              }}
            >
              {copy.title}.
            </h1>
            <p className="mt-5 text-[var(--text-secondary)] text-[length:var(--fs-lg)] max-w-2xl leading-relaxed mx-auto md:mx-0">
              {copy.intro}
            </p>
          </div>

          <WorkGrid initialFilter={category} hideFilters />
        </div>
      </div>
    </SiteShell>
  );
}
