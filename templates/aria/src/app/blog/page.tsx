/* DEMO_CONTENT */
/*
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { POSTS, ALL_CATEGORIES } from "@/lib/blog-data";
import { SITE_CONFIG } from "@/lib/site-config";

/* Abstract monochrome SVG glyphs per category, drawn with the brand-accent
 * gradient stroke. Renders in place of stock imagery on every card. Each
 * glyph lives in a 200x80 viewBox; the featured-hero variant scales to a
 * wider 21:9 aspect ratio. Mirrors the structure of CATEGORY_EMOJI but
 * returns designed SVG nodes instead of emoji literals. */
const CATEGORY_GLYPH: Record<string, ReactNode> = {
  Engineering: (
    <svg viewBox="0 0 200 80" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="blog-glyph-engineering" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <g stroke="url(#blog-glyph-engineering)" strokeWidth="1.2" fill="none">
        <path d="M10 40h40l8-14 12 28 10-22 8 8h40" />
        <circle cx="50" cy="40" r="3" fill="url(#blog-glyph-engineering)" stroke="none" />
        <circle cx="118" cy="40" r="3" fill="url(#blog-glyph-engineering)" stroke="none" />
        <path d="M130 40h60M155 25v30M170 32v16" opacity="0.55" />
      </g>
    </svg>
  ),
  "AI & ML": (
    <svg viewBox="0 0 200 80" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="blog-glyph-aiml" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g stroke="url(#blog-glyph-aiml)" strokeWidth="1.2" fill="none">
        <circle cx="40" cy="22" r="4" />
        <circle cx="40" cy="58" r="4" />
        <circle cx="100" cy="14" r="4" />
        <circle cx="100" cy="40" r="4" />
        <circle cx="100" cy="66" r="4" />
        <circle cx="160" cy="40" r="4" />
        <path d="M44 22l52 -8M44 22l52 18M44 58l52 -18M44 58l52 8M104 14l52 26M104 40l52 0M104 66l52 -26" opacity="0.45" />
      </g>
    </svg>
  ),
  Product: (
    <svg viewBox="0 0 200 80" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="blog-glyph-product" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <g stroke="url(#blog-glyph-product)" strokeWidth="1.2" fill="none">
        <rect x="20" y="18" width="42" height="44" rx="3" />
        <rect x="80" y="18" width="42" height="44" rx="3" />
        <rect x="140" y="18" width="42" height="44" rx="3" />
        <path d="M62 40h18M122 40h18" opacity="0.55" />
        <path d="M30 30h22M30 36h16M90 30h22M90 36h16M150 30h22M150 36h16" opacity="0.45" />
      </g>
    </svg>
  ),
  Company: (
    <svg viewBox="0 0 200 80" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="blog-glyph-company" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g stroke="url(#blog-glyph-company)" strokeWidth="1.2" fill="none">
        <path d="M40 64V32l24-14 24 14v32" />
        <path d="M50 64V44h28v20" opacity="0.6" />
        <path d="M58 50h12M58 56h12" opacity="0.45" />
        <path d="M100 64V42l24-10 24 10v22" opacity="0.85" />
        <path d="M110 64V52h28v12" opacity="0.55" />
      </g>
    </svg>
  ),
  Tutorial: (
    <svg viewBox="0 0 200 80" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="blog-glyph-tutorial" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g stroke="url(#blog-glyph-tutorial)" strokeWidth="1.2" fill="none">
        <path d="M30 22h60v36H30zM30 22l-6 4v36l6-4M90 22l6 4v36l-6-4" />
        <path d="M40 32h40M40 38h36M40 44h40M40 50h28" opacity="0.5" />
        <path d="M120 22h50v36h-50zM120 22l-6 4v36l6-4M170 22l6 4v36l-6-4" opacity="0.85" />
        <path d="M128 32h34M128 38h30M128 44h34M128 50h24" opacity="0.5" />
      </g>
    </svg>
  ),
  "Case Study": (
    <svg viewBox="0 0 200 80" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="blog-glyph-casestudy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <g stroke="url(#blog-glyph-casestudy)" strokeWidth="1.2" fill="none">
        <path d="M20 64h160M28 64V46M48 64V36M68 64V28M88 64V40M108 64V22M128 64V32M148 64V18M168 64V26" />
        <path d="M28 46l20 -10l20 -8l20 12l20 -18l20 10l20 -14l20 8" opacity="0.7" />
      </g>
    </svg>
  ),
};

/* Larger featured-hero variant for the lead article. Uses a 21:9 viewBox
 * matching the aspect ratio of the card hero strip so the artwork fills it
 * cleanly. Switches by category when more featured posts come online. */
const FEATURED_GLYPH: Record<string, ReactNode> = {
  Engineering: (
    <svg viewBox="0 0 420 180" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="blog-glyph-featured-eng" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id="blog-glyph-featured-eng-glow" cx="0.5" cy="0.5" r="0.55">
          <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="420" height="180" fill="url(#blog-glyph-featured-eng-glow)" />
      <g stroke="url(#blog-glyph-featured-eng)" strokeWidth="1.3" fill="none">
        <path d="M20 90h60l14 -32l24 64l20 -48l16 16h80l14 -22l22 44l18 -28h120" />
        <circle cx="80" cy="90" r="4.5" fill="url(#blog-glyph-featured-eng)" stroke="none" />
        <circle cx="234" cy="90" r="4.5" fill="url(#blog-glyph-featured-eng)" stroke="none" />
        <circle cx="338" cy="90" r="4.5" fill="url(#blog-glyph-featured-eng)" stroke="none" />
        <path d="M40 130h160M40 50h120M260 130h140M280 50h80" opacity="0.32" />
        <path d="M310 80v20M340 70v30M370 80v20M400 75v25" opacity="0.42" />
      </g>
    </svg>
  ),
};

export default function BlogIndexPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const filteredPosts = activeCategory === "All"
    ? POSTS
    : POSTS.filter((p) => p.category === activeCategory);

  const featuredPost = POSTS.find((p) => p.featured);
  const gridPosts = filteredPosts.filter((p) => !p.featured || activeCategory !== "All");

  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              Blog
            </p>
            <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-6xl">
              Insights from the {SITE_CONFIG.name} team
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Deep dives into AI, product development, and how modern teams create content at scale.
            </p>
          </div>

          {/* Category filter */}
          <div className="mb-12 flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={`rounded-full px-4 py-1.5 text-sm transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-(--brand-accent) text-brand-accent-foreground shadow-[0_0_20px_var(--brand-glow)]"
                    : "border border-(--glass-10) text-muted-foreground hover:border-(--glass-20) hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Featured post */}
          {activeCategory === "All" && featuredPost && (
            <div className="mb-12">
              <Link href={`/blog/${featuredPost.slug}/`} className="group block">
                <div className="overflow-hidden rounded-2xl border border-(--glass-8) bg-(--bg-surface) transition-all duration-300 hover:border-(--glass-15) hover:shadow-[0_0_40px_var(--brand-glow)]">
                  {/* Designed hero glyph (replaces stock imagery) */}
                  <div className="relative aspect-[21/9] overflow-hidden bg-gradient-to-br from-(--brand-accent)/15 via-(--bg-surface) to-(--bg-elevated)">
                    <div className="absolute inset-0 flex items-center justify-center">
                      {FEATURED_GLYPH[featuredPost.category] ?? CATEGORY_GLYPH[featuredPost.category]}
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="mb-3 flex items-center gap-3">
                      <span className="rounded-full bg-(--brand-accent)/10 px-3 py-0.5 text-xs font-medium text-(--brand-accent-text)">
                        {featuredPost.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {featuredPost.readTime}
                      </span>
                    </div>
                    <h2 className="mb-3 text-2xl font-semibold transition-colors group-hover:text-(--brand-accent-text) md:text-3xl">
                      {featuredPost.title}
                    </h2>
                    <p className="mb-4 max-w-2xl text-muted-foreground">{featuredPost.excerpt}</p>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-(--brand-accent-text)">
                      Read article <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          )}

          {/* Post grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gridPosts.map((post) => (
              <div key={post.slug} className="animate-enter">
                <Link href={`/blog/${post.slug}/`} className="group block h-full">
                  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-(--glass-8) bg-(--bg-surface) transition-all duration-300 hover:border-(--glass-15) hover:shadow-[0_8px_25px_var(--shadow-card-hover)]">
                    <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-(--brand-accent)/10 to-(--bg-elevated)">
                      <div className="absolute inset-0 flex items-center justify-center px-6">
                        {CATEGORY_GLYPH[post.category] ?? CATEGORY_GLYPH.Engineering}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-3 flex items-center gap-3">
                        <span className="text-xs text-(--brand-accent-text)">{post.category}</span>
                        <span className="text-xs text-muted-foreground">{post.date}</span>
                      </div>
                      <h3 className="mb-2 text-base font-semibold leading-snug transition-colors group-hover:text-(--brand-accent-text)">
                        {post.title}
                      </h3>
                      <p className="mb-4 flex-1 text-sm text-muted-foreground leading-relaxed line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {post.readTime}
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
