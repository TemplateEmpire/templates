import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { BLOG_POSTS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog",
  description: `Engineering insights, product updates, and lessons from building ${SITE.name}.`,
};

export default function BlogPage() {
  const featured = BLOG_POSTS[0];
  const rest = BLOG_POSTS.slice(1);

  return (
    <SiteShell>
      {/* Header */}
      <section className="bg-[var(--bg-deep)] pt-20 pb-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-4">
            From the team
          </p>
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-3">Blog</h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-lg">
            Engineering deep-dives, product thinking, and PM best practices, written by the people building Orbit.
          </p>
        </div>
      </section>

      <section className="bg-[var(--bg-base)] py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {/* Tag bar (decorative) */}
          <div className="flex gap-2 mb-8 flex-wrap">
            {["All", "Engineering", "Product", "Process", "Open Source"].map((tag) => (
              <button
                key={tag}
                className={`rounded-full px-3 py-1 text-[11px] font-medium border transition-colors ${
                  tag === "All"
                    ? "border-[var(--brand-accent-solid)] bg-[var(--brand-accent-subtle)] text-[var(--brand-accent-text)]"
                    : "border-[var(--border-default)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Featured post */}
          <article className="rounded-xl border border-[var(--brand-accent-solid)]/40 bg-[var(--bg-surface)] p-7 mb-8 group hover:border-[var(--brand-accent-solid)]/80 transition-colors">
            <div className="flex flex-col md:flex-row md:items-start gap-5">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <span className="rounded-full bg-[var(--brand-accent-subtle)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--brand-accent-text)]">
                    Featured
                  </span>
                  <span className="text-[11px] text-[var(--text-tertiary)]">{featured.tags[0]}</span>
                </div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2 group-hover:text-[var(--brand-accent-text)] transition-colors">
                  {featured.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">{featured.excerpt}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-[var(--brand-accent-solid)] flex items-center justify-center text-[9px] font-bold text-white">
                      {featured.author[0]}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {featured.author} · {featured.date} · {featured.readTime}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--brand-accent-text)] flex items-center gap-1 group-hover:gap-2 transition-all">
                    Read <ArrowRight size={12} />
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Post grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {rest.map((post) => (
              <article
                key={post.title}
                className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 group hover:border-[var(--border-strong)] transition-colors"
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--brand-accent-text)] mb-2 block">
                  {post.tags[0]}
                </span>
                <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2 leading-snug group-hover:text-[var(--brand-accent-text)] transition-colors">
                  {post.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[var(--text-tertiary)]">
                    {post.author} · {post.date}
                  </span>
                  <span className="text-[10px] text-[var(--text-tertiary)]">{post.readTime}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
