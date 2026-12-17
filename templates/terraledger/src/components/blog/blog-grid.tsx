/* DEMO_CONTENT
 * Renders sample blog posts (mock authors, fictional article metadata,
 * illustrative categories) supplied by src/lib/blog-content.ts. Replace
 * the content source before publishing. See DEMO_CONTENT.md.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getCategoryColor } from "@/lib/blog-utils";
import type { BlogPost } from "@/lib/emissions-data";

const CATEGORIES = [
  "All",
  "Regulation",
  "Methodology",
  "Operations",
  "Education",
  "Strategy",
  "Supply Chain",
  "Technology",
] as const;

type Category = (typeof CATEGORIES)[number];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

interface ArticleCardProps {
  post: BlogPost;
  index: number;
}

function ArticleCard({ post, index }: ArticleCardProps) {
  return (
    <article
      className="animate-fade-up group relative flex flex-col rounded-xl border border-border bg-card hover:shadow-md transition-shadow duration-200"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex flex-col flex-1 p-6">
        <div
          className={cn(
            "inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mb-3",
            getCategoryColor(post.category)
          )}
        >
          {post.category}
        </div>
        <h3 className="text-base font-semibold text-foreground leading-snug mb-2 group-hover:text-primary transition-colors">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 flex-1">
          {post.excerpt}
        </p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/60">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex-shrink-0">
              {post.author.name.charAt(0)}
            </div>
            <span className="text-xs text-muted-foreground truncate max-w-[120px]">
              {post.author.name}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
          </div>
        </div>
      </div>
      <div className="px-6 pb-5">
        <span className="text-xs font-semibold text-primary">Read article →</span>
      </div>
    </article>
  );
}

interface FeaturedCardProps {
  post: BlogPost;
}

function FeaturedCard({ post }: FeaturedCardProps) {
  return (
    <article
      className="animate-fade-up group rounded-xl border border-border bg-card hover:shadow-lg transition-shadow duration-200 mb-8"
    >
      <div className="p-8 sm:flex sm:gap-8 sm:items-start">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-4">
            <div
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                getCategoryColor(post.category)
              )}
            >
              {post.category}
            </div>
            <span className="text-xs font-medium text-primary bg-primary/10 rounded-full px-2.5 py-0.5">
              Featured
            </span>
          </div>
          <h2 className="text-2xl font-bold text-foreground leading-tight mb-3 group-hover:text-primary transition-colors font-sans">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-5 max-w-2xl">
            {post.excerpt}
          </p>
          <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
                {post.author.name.charAt(0)}
              </div>
              <span className="font-medium text-foreground">{post.author.name}</span>
              <span className="text-muted-foreground/60">-</span>
              <span>{post.author.role}</span>
            </div>
            <span aria-hidden="true" className="text-border">·</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true" className="text-border">·</span>
            <span>{post.readTime}</span>
          </div>
        </div>
        <div className="hidden sm:flex flex-col justify-end mt-4 sm:mt-0">
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap"
          >
            Read article →
          </Link>
        </div>
      </div>
    </article>
  );
}

interface BlogGridProps {
  posts: readonly BlogPost[];
}

export function BlogGrid({ posts }: BlogGridProps) {
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  const filtered =
    activeCategory === "All"
      ? posts
      : posts.filter((p) => p.category === activeCategory);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Category filter pills */}
      <div
        className="flex flex-wrap gap-2 mb-10"
        role="group"
        aria-label="Filter by category"
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            aria-pressed={activeCategory === cat}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              activeCategory === cat
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured post */}
      {featured && <FeaturedCard post={featured} />}

      {/* Article grid */}
      {rest.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post, i) => (
            <ArticleCard key={post.slug} post={post} index={i} />
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-16">
          No articles in this category yet.
        </p>
      )}
    </section>
  );
}
