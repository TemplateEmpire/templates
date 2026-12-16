import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { BLOG_ARTICLES } from "@/lib/blog-articles";
import { BLOG_POSTS } from "@/lib/mock-data";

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
      <article className="px-4 pt-14 pb-24">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/blog/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            All articles
          </Link>

          <header className="mb-10 border-b border-[var(--scrim-white-08)] pb-8">
            <div className="mb-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
              ))}
            </div>
            <h1 className="text-balance font-display text-(length:--step-4) font-bold leading-tight tracking-tight text-[var(--text-primary)]">
              {post.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">{post.excerpt}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-tertiary)]">
              <span>{post.author}</span>
              <span>{post.date}</span>
              <span className="flex items-center gap-1">
                <Clock size={14} aria-hidden="true" />
                {post.readTime} min read
              </span>
            </p>
          </header>

          <div className="space-y-10">
            {sections.map((section, i) => (
              <section key={section.heading ?? i} className="space-y-4">
                {section.heading && (
                  <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">{section.heading}</h2>
                )}
                {section.paragraphs.map((text) => (
                  <p key={text} className="leading-relaxed text-[var(--text-secondary)]">{text}</p>
                ))}
                {section.list && (
                  <ul className="list-disc space-y-2 pl-5 leading-relaxed text-[var(--text-secondary)] marker:text-[var(--brand-accent-text)]">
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
              className="mt-14 block rounded-2xl border border-[var(--scrim-white-08)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--brand-accent)]"
            >
              <span className="text-xs font-medium text-[var(--text-tertiary)]">Next article</span>
              <span className="mt-1 flex items-center justify-between gap-4 font-semibold text-[var(--text-primary)]">
                {next.title}
                <ArrowRight size={16} className="shrink-0 text-[var(--brand-accent-text)]" aria-hidden="true" />
              </span>
            </Link>
          )}
        </div>
      </article>
    </SiteShell>
  );
}
