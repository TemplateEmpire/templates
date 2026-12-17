"use client";

/* "use client" remains because of the category-filter useState. The Motion
   import previously used for purely-declarative entry animations has been
   removed; the CSS `animate-fade-up` utility covers the same effect with
   zero JS in the critical path. */
import { useState, useMemo } from "react";
import Link from "next/link";

import { ArrowRight, BookOpen, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { MOCK_BLOG_POSTS } from "@/lib/mock-data";

const CATEGORY_GRADIENTS: Record<string, string> = {
  Compliance: "from-primary to-secondary",
  "UX & Design": "from-primary to-secondary",
  Technology: "from-primary to-secondary",
  "Clinical Operations": "from-primary to-secondary",
};

function categoryGradient(category: string) {
  return CATEGORY_GRADIENTS[category] ?? "from-primary to-secondary";
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");


  const allCategories = useMemo(() => {
    const cats = Array.from(new Set(MOCK_BLOG_POSTS.map((p) => p.category)));
    return ["All", ...cats];
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return MOCK_BLOG_POSTS;
    return MOCK_BLOG_POSTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const featured = filtered[0] ?? null;
  const rest = filtered.slice(1);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="border-b border-border py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
                  Clinical Insights &amp; Best Practices
                </h1>
                <p className="mt-2 text-muted-foreground">
                  Practical guidance for modern care teams.
                </p>
              </div>

              {/* Category filter */}
              <div className="flex flex-wrap gap-2">
                {allCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      activeCategory === cat
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted",
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Content ───────────────────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {filtered.length === 0 ? (
              <div className="py-20 text-center text-muted-foreground">
                No articles in this category yet.
              </div>
            ) : (
              <>
                {/* Featured post */}
                {featured && (
                  <div className="animate-fade-up mb-10">
                    <Link
                      href={`/blog/${featured.slug}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg sm:flex-row"
                    >
                      {/* Color placeholder */}
                      <div
                        className={cn(
                          "flex h-48 items-center justify-center bg-gradient-to-br sm:h-auto sm:w-72 sm:shrink-0 lg:w-96",
                          categoryGradient(featured.category),
                        )}
                        aria-hidden="true"
                      >
                        <BookOpen className="h-16 w-16 text-white/40" />
                      </div>

                      <div className="flex flex-1 flex-col justify-center p-8">
                        <span className="mb-3 inline-flex w-fit items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                          {featured.category}
                        </span>
                        <h2 className="mb-3 text-2xl font-bold text-foreground transition-colors group-hover:text-primary">
                          {featured.title}
                        </h2>
                        <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
                          {featured.excerpt}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5" aria-hidden="true" />
                              {featured.author}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {featured.readTime} min read
                            </span>
                          </div>
                          <span className="flex items-center gap-1 text-sm font-medium text-primary">
                            Read article
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                )}

                {/* Grid of remaining posts */}
                {rest.length > 0 && (
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((post, i) => (
                      <div
                        key={post.slug}
                        className="animate-fade-up"
                        style={{ animationDelay: `${i * 70}ms` }}
                      >
                        <Link
                          href={`/blog/${post.slug}`}
                          className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-md"
                        >
                          {/* Color placeholder */}
                          <div
                            className={cn(
                              "flex h-40 items-center justify-center bg-gradient-to-br",
                              categoryGradient(post.category),
                            )}
                            aria-hidden="true"
                          >
                            <BookOpen className="h-10 w-10 text-white/40" />
                          </div>

                          <div className="flex flex-1 flex-col p-6">
                            <span className="mb-2 inline-flex w-fit rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                              {post.category}
                            </span>
                            <h3 className="mb-2 font-bold text-foreground transition-colors group-hover:text-primary line-clamp-2">
                              {post.title}
                            </h3>
                            <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                              {post.excerpt}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" aria-hidden="true" />
                                {post.author.replace("Dr. ", "Dr. ")}
                              </span>
                              <span>·</span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {post.readTime} min
                              </span>
                              <span>·</span>
                              <span>{formatDate(post.date)}</span>
                            </div>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pagination signal */}
                <div className="mt-10 flex flex-col items-center gap-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {filtered.length} of 12 articles
                  </p>
                  <button
                    type="button"
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
                  >
                    Load more articles
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
