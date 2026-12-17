import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Calendar, Clock, User } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { MOCK_BLOG_POSTS } from "@/lib/mock-data";

/* ── Static params ────────────────────────────────────────────────── */

export function generateStaticParams() {
  return MOCK_BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

/* ── Metadata ─────────────────────────────────────────────────────── */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = MOCK_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Article not found" };

  return {
    title: post.title,
    description: post.excerpt,
  };
}

/* ── Helpers ──────────────────────────────────────────────────────── */

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/* ── Page ─────────────────────────────────────────────────────────── */

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = MOCK_BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const paragraphs = post.content.split(/\n\n+/).filter(Boolean);
  const relatedPosts = MOCK_BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <div className="border-b border-border bg-card py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <span className="mb-4 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {post.category}
            </span>
            <h1 className="mb-6 text-3xl font-bold leading-tight text-foreground sm:text-4xl">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <User className="h-4 w-4" aria-hidden="true" />
                {post.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {formatDate(post.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {post.readTime} min read
              </span>
            </div>
          </div>
        </div>

        {/* ── Article body ──────────────────────────────────────────── */}
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="md:grid md:grid-cols-[1fr_280px] md:gap-12">
            {/* Main content */}
            <article className="min-w-0">
              <p className="mb-6 text-lg font-medium leading-relaxed text-foreground">
                {post.excerpt}
              </p>
              <div className="prose-p:mb-5 space-y-5 text-foreground">
                {paragraphs.map((para, i) => (
                  <p key={i} className="leading-relaxed text-foreground/90">
                    {para}
                  </p>
                ))}
              </div>

              {/* Related posts — mobile */}
              <div className="mt-12 md:hidden">
                <RelatedPosts posts={relatedPosts} />
              </div>
            </article>

            {/* Sidebar */}
            <aside className="hidden md:block">
              <div className="sticky top-24 space-y-6">
                {/* Article meta card */}
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    About this article
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div>
                        <div className="text-xs text-muted-foreground">Author</div>
                        <div className="text-sm font-medium text-foreground">{post.author}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div>
                        <div className="text-xs text-muted-foreground">Published</div>
                        <div className="text-sm font-medium text-foreground">{formatDate(post.date)}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div>
                        <div className="text-xs text-muted-foreground">Reading time</div>
                        <div className="text-sm font-medium text-foreground">{post.readTime} min read</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Related posts — desktop */}
                <RelatedPosts posts={relatedPosts} />
              </div>
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

/* ── Related posts sub-component ─────────────────────────────────── */

function RelatedPosts({
  posts,
}: {
  posts: typeof MOCK_BLOG_POSTS;
}) {
  if (posts.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
        More articles
      </h3>
      <div className="space-y-4">
        {posts.map((related) => (
          <Link
            key={related.slug}
            href={`/blog/${related.slug}`}
            className="group block"
          >
            <span className="mb-1 text-xs text-muted-foreground">{related.category}</span>
            <p className="text-sm font-medium text-foreground transition-colors group-hover:text-primary line-clamp-2">
              {related.title}
            </p>
            <span className="mt-1 text-xs text-muted-foreground">
              {related.readTime} min read
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
