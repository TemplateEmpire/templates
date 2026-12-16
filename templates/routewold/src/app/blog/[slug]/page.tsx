import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { BLOG_ARTICLES } from "@/lib/blog-articles";
import { BLOG_POSTS } from "@/lib/site";
import { formatDate } from "@/lib/utils";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}/` },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const index = BLOG_POSTS.findIndex((p) => p.slug === slug);
  const post = BLOG_POSTS[index];
  const sections = BLOG_ARTICLES[slug];
  if (!post || !sections) notFound();
  const next = BLOG_POSTS[(index + 1) % BLOG_POSTS.length];

  return (
    <SiteShell>
      <article className="px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/blog/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All articles
          </Link>

          <header className="mb-10 border-b border-[var(--border-subtle)] pb-8">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <Badge variant="blue">{post.category}</Badge>
              <span className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                <Clock className="size-3" aria-hidden="true" />
                {post.readTime} read
              </span>
              <span className="font-mono text-xs text-[var(--text-tertiary)]">{formatDate(post.date)}</span>
            </div>
            <h1
              className="text-balance font-bold leading-tight text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-4xl)" }}
            >
              {post.title}
            </h1>
            <p className="mt-4 text-[var(--text-secondary)]" style={{ fontSize: "var(--fs-lg)" }}>
              {post.excerpt}
            </p>
          </header>

          <div className="space-y-10">
            {sections.map((section, i) => (
              <section key={section.heading ?? i} className="space-y-4">
                {section.heading && (
                  <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-xl)" }}>
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((text) => (
                  <p key={text} className="leading-relaxed text-[var(--text-secondary)]">{text}</p>
                ))}
                {section.list && (
                  <ul className="list-disc space-y-2 pl-5 leading-relaxed text-[var(--text-secondary)] marker:text-[var(--accent-text)]">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {next && (
            <Link
              href={`/blog/${next.slug}/`}
              className="mt-14 block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-default)]"
            >
              <span className="text-xs text-[var(--text-tertiary)]">Next article</span>
              <span className="mt-1 flex items-center justify-between gap-4 font-semibold text-[var(--text-primary)]">
                {next.title}
                <ArrowRight className="size-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              </span>
            </Link>
          )}
        </div>
      </article>
    </SiteShell>
  );
}
