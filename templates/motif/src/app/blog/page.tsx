import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { BLOG_POSTS } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Blog",
  description:
    `Thinking from the ${SITE_CONFIG.name} Studio team: on design, strategy, engineering, and the creative process.`,
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  const [featured, ...rest] = BLOG_POSTS;

  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          {/* Header */}
          <div className="mb-16 text-center md:text-left">
            <span
              className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              Journal
            </span>
            <h1
              className="mt-3 font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] max-w-xl mx-auto md:mx-0"
              style={{
                fontSize: "var(--fs-4xl)",
                lineHeight: 0.95,
                letterSpacing: "var(--tracking-display)",
              }}
            >
              Thinking out loud.
            </h1>
          </div>

          {/* Featured post */}
          <Link
            href={`/blog/${featured.slug}/`}
            className="group block mb-16 rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-border)] hover:bg-[var(--bg-elevated)] transition-all"
            aria-label={`Featured: ${featured.title}`}
          >
            <div
              className="h-64 md:h-80 relative"
              style={{
                background: `linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-deep) 100%)`,
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
                style={{
                  background: `radial-gradient(ellipse 60% 80% at 20% 50%, ${featured.accentColor.replace(")", " / 0.18)")}, transparent)`,
                }}
              />
              <div className="absolute bottom-6 left-7">
                <Badge variant="lime">Featured</Badge>
              </div>
            </div>

            <div className="p-7 md:p-9">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="category" size="sm">
                  {featured.category}
                </Badge>
                <span className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)]">
                  {featured.readMinutes} min read · {formatDate(featured.date)}
                </span>
              </div>
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] mb-3 group-hover:text-[var(--accent-text)] transition-colors"
                style={{ fontSize: "var(--fs-2xl)", letterSpacing: "-0.02em" }}
              >
                {featured.title}
              </h2>
              <p className="text-[var(--text-secondary)] text-[length:var(--fs-base)] mb-5 max-w-2xl leading-relaxed">
                {featured.excerpt}
              </p>
              <div className="flex items-center gap-2 text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium">
                Read article
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </div>
            </div>
          </Link>

          {/* Remaining posts */}
          <ul
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            aria-label="Blog posts"
          >
            {rest.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}/`}
                  className="group flex flex-col h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)] hover:bg-[var(--bg-elevated)] transition-all overflow-hidden"
                  aria-label={post.title}
                >
                  <div
                    className="h-36 shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${post.accentColor.replace(")", " / 0.20)")} 0%, var(--bg-elevated) 100%)`,
                    }}
                    aria-hidden="true"
                  />
                  <div className="p-6 flex flex-col flex-1 gap-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="category" size="sm">
                        {post.category}
                      </Badge>
                      <span className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)]">
                        {post.readMinutes} min
                      </span>
                    </div>
                    <h3
                      className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors leading-snug"
                      style={{ fontSize: "var(--fs-md)", letterSpacing: "-0.02em" }}
                    >
                      {post.title}
                    </h3>
                    <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed flex-1 line-clamp-3">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-[var(--border-subtle)]">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-[var(--accent-foreground)]"
                          style={{ backgroundColor: post.accentColor }}
                          aria-hidden="true"
                        >
                          {post.authorInitials}
                        </div>
                        <span className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)]">
                          {post.author}
                        </span>
                      </div>
                      <span className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)]">
                        {formatDate(post.date)}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SiteShell>
  );
}
