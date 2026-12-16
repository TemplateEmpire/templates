/* DEMO_CONTENT
 * Motif — Blog post detail page.
 *
 * The BODY_PARAGRAPHS constant below is placeholder editorial copy in
 * the Motif voice, rendered for EVERY blog slug until you wire a real
 * CMS. Replace with per-post content (or an MDX/CMS integration) before
 * publishing. All blog metadata (title, excerpt, author, date) comes
 * from BLOG_POSTS in src/lib/demo-content-data.ts — also fictional.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, User } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { BLOG_POSTS } from "@/lib/site";
import { formatDate } from "@/lib/utils";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}/` },
  };
}

// Demo article body paragraphs (same for all posts – developer replaces with real CMS)
const BODY_PARAGRAPHS = [
  "Every project we take on starts with a question we ask ourselves before we ask the client anything: what's the real problem here? Not the stated problem, not the brief, not the RFP. The real problem: the one that's generating all the symptoms the client is describing.",
  "It sounds simple. It rarely is. Clients have been living inside their problem for so long that the shape of it has become invisible to them. They can describe the symptoms with precision, 'our bounce rate is high', 'users don't understand our differentiator', 'we look like every other company in our sector', but the root cause is usually one layer deeper.",
  "The best design work we've ever done has started not with a brief or a moodboard, but with a long conversation in which we systematically disassembled every assumption the client brought to the table. Not to be contrarian. To build correctly.",
  "There's a saying in surgery: never operate on the wrong body part, no matter how well you do it. Design has an equivalent: never solve the wrong problem, no matter how beautifully you solve it. A staggeringly well-crafted identity for a product no one needs is still a waste of everyone's resources.",
  "The work we're most proud of, the projects where the client called us six months after launch to say the thing had exceeded every target, those projects all had one thing in common: we spent the first two to three weeks of engagement doing nothing but listening, questioning, and mapping. We built the picture before we picked up the pencil.",
  "What does this look like in practice? It starts with deep dives: structured conversations with the leadership team, individual contributors, and where possible, customers. We're looking for the gap between what people say and what they do, between the company's stated identity and its revealed identity, between the problem as described and the problem as experienced.",
  "This phase is uncomfortable for some clients. It should be. We're not there to validate. We're there to understand. The best output of a discovery phase is sometimes not a cleaner brief but a completely different brief. A strategic pivot before a single pixel is moved.",
  "If you're reading this and preparing a new project brief, here's our recommendation: before you write what you need, write what's happening. Describe the situation as it exists today, the business context, the competitive landscape, what your customers are saying, what's working and what isn't. The brief can come out of that. Good studios will help you write it.",
];

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) notFound();

  const postIndex = BLOG_POSTS.indexOf(post);
  const relatedPosts = BLOG_POSTS.filter((_, i) => i !== postIndex).slice(0, 3);

  return (
    <SiteShell>
      <article className="pt-28 pb-[var(--spacing-section)]">
        {/* Hero */}
        <div
          className="relative overflow-hidden py-20"
          style={{
            background: `linear-gradient(135deg, ${post.accentColor.replace(")", " / 0.12)")} 0%, var(--bg-deep) 100%)`,
          }}
        >
          <div className="relative mx-auto max-w-3xl px-5 md:px-8 text-center md:text-left">
            <Link
              href="/blog/"
              className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[length:var(--fs-sm)] mb-10 transition-colors"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              All articles
            </Link>

            <div className="flex items-center justify-center md:justify-start gap-3 mb-5">
              <Badge variant="lime">{post.category}</Badge>
            </div>

            <h1
              className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] mb-6"
              style={{ fontSize: "var(--fs-4xl)", lineHeight: 1.05, letterSpacing: "-0.04em" }}
            >
              {post.title}
            </h1>

            <p className="text-[var(--text-secondary)] text-[length:var(--fs-lg)] leading-relaxed mb-8">
              {post.excerpt}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-5 text-[var(--text-tertiary)] text-[length:var(--fs-sm)]">
              <span className="flex items-center gap-2">
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-[var(--accent-foreground)]"
                  style={{ backgroundColor: post.accentColor }}
                  aria-hidden="true"
                >
                  {post.authorInitials}
                </div>
                <User size={12} aria-hidden="true" />
                {post.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={12} aria-hidden="true" />
                {post.readMinutes} min read
              </span>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="mx-auto max-w-3xl px-5 md:px-8 mt-14">
          <div className="flex flex-col gap-6">
            {BODY_PARAGRAPHS.map((para, i) => (
              <p
                key={i}
                className="text-[var(--text-secondary)] text-[length:var(--fs-md)] leading-relaxed"
              >
                {para}
              </p>
            ))}
          </div>
        </div>

        {/* Related posts */}
        <div className="mx-auto max-w-7xl px-5 md:px-8 mt-24 pt-12 border-t border-[var(--border-subtle)]">
          <h2
            className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-xl)] mb-8"
            style={{ letterSpacing: "-0.02em" }}
          >
            More from our journal
          </h2>
          <ul
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
            aria-label="Related articles"
          >
            {relatedPosts.map((related) => (
              <li key={related.slug}>
                <Link
                  href={`/blog/${related.slug}/`}
                  className="group flex flex-col gap-3 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-default)] transition-all"
                >
                  <Badge variant="category" size="sm" className="w-fit">
                    {related.category}
                  </Badge>
                  <h3
                    className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors leading-snug"
                    style={{ fontSize: "var(--fs-base)", letterSpacing: "-0.02em" }}
                  >
                    {related.title}
                  </h3>
                  <p className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)]">
                    {related.readMinutes} min · {formatDate(related.date)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </SiteShell>
  );
}
