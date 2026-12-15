"use client";

/* DEMO_CONTENT
 * Blog listing UI consuming the demo posts in src/lib/blog-data.ts.
 * Replace the post catalogue with your own articles before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { POSTS, ALL_CATEGORIES, CATEGORY_EMOJI } from "@/lib/blog-data";

export default function BlogIndexPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const filteredPosts = activeCategory === "All"
    ? POSTS
    : POSTS.filter((p) => p.category === activeCategory);

  const featuredPost = POSTS.find((p) => p.featured);
  const gridPosts = filteredPosts.filter((p) => !p.featured || activeCategory !== "All");

  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      <section className="relative px-6 pt-32 pb-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
              Blog
            </p>
            <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-6xl">
              Hosting, revenue & operations
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Field notes from multi-property hosts, channel-sync engineers, and the revenue team.
              Pricing strategy, channel mix, guest experience, and the regulatory landscape.
            </p>
          </div>

          {/* Category filter */}
          <div className="mb-12 flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-sm transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-(--brand-accent) text-brand-accent-foreground shadow-[0_0_20px_var(--brand-glow)]"
                    : "border border-white/10 text-muted-foreground hover:border-white/20 hover:text-foreground"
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
                <div className="overflow-hidden rounded-2xl border border-white/8 bg-(--bg-surface) transition-all duration-300 hover:border-white/15 hover:shadow-[0_0_40px_var(--brand-glow)]">
                  {/* Placeholder hero image — developer drops in real post art */}
                  <div className="aspect-[21/9] bg-gradient-to-br from-(--brand-accent)/15 via-(--bg-surface) to-(--bg-elevated)">
                    <div className="flex h-full items-center justify-center">
                      <span className="text-6xl opacity-20">{CATEGORY_EMOJI[featuredPost.category] ?? "🏡"}</span>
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
                    <h2 className="mb-3 text-2xl font-semibold transition-colors group-hover:text-(--brand-accent) md:text-3xl">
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
                  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/8 bg-(--bg-surface) transition-all duration-300 hover:border-white/15 hover:shadow-lg hover:shadow-black/30">
                    <div className="aspect-[16/9] bg-gradient-to-br from-(--brand-accent)/8 to-(--bg-elevated)">
                      <div className="flex h-full items-center justify-center">
                        <span className="text-3xl opacity-15">
                          {CATEGORY_EMOJI[post.category] ?? "💜"}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-3 flex items-center gap-3">
                        <span className="text-xs text-(--brand-accent-text)">{post.category}</span>
                        <span className="text-xs text-muted-foreground">{post.date}</span>
                      </div>
                      <h3 className="mb-2 text-base font-semibold leading-snug transition-colors group-hover:text-(--brand-accent)">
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

      <Footer />
    </main>
  );
}
