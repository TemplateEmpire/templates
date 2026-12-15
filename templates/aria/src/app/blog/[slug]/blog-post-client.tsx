/* DEMO_CONTENT */
/*
 * This component renders individual blog posts. It contains one piece of
 * hardcoded demo content in the Author Card: a generic author bio string
 * ("Passionate about building AI systems...") using placeholder prior-employer
 * references (Demo Employer A, Demo Employer B). Before launch, developers MUST
 * replace this bio with real author copy or drive it from post metadata.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

import Link from "next/link";
import { ArrowLeft, Clock, User } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

interface BlogPost {
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: { name: string; role: string };
  content: string[];
}

function extractHeadings(content: string[]): { id: string; text: string; level: number }[] {
  return content
    .filter((line) => line.startsWith("## ") || line.startsWith("### "))
    .map((line) => {
      const level = line.startsWith("### ") ? 3 : 2;
      const text = line.replace(/^#{2,3}\s+/, "");
      const id = text.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/(^-|-$)/g, "");
      return { id, text, level };
    });
}

function renderContent(content: string[]) {
  return content.map((block) => {
    if (block.startsWith("### ")) {
      const text = block.replace("### ", "");
      const id = text.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/(^-|-$)/g, "");
      return (
        <h3 key={id} id={id} className="mb-4 mt-10 scroll-mt-24 font-display text-xl font-semibold text-(--text-primary)">
          {text}
        </h3>
      );
    }
    if (block.startsWith("## ")) {
      const text = block.replace("## ", "");
      const id = text.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/(^-|-$)/g, "");
      return (
        <h2 key={id} id={id} className="mb-4 mt-12 scroll-mt-24 font-display text-2xl font-bold text-(--text-primary)">
          {text}
        </h2>
      );
    }
    return (
      <p key={block.slice(0, 40)} className="mb-6 leading-relaxed text-(--text-secondary)">
        {block}
      </p>
    );
  });
}

export function BlogPostClient({ post }: { post: BlogPost }) {
  const headings = extractHeadings(post.content);

  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="mx-auto max-w-4xl">
          <div>
            <div>
              <Link
                href="/blog/"
                className="mb-8 inline-flex items-center gap-2 text-sm text-(--text-tertiary) transition-colors hover:text-(--brand-accent-text)"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Blog
              </Link>
            </div>

            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-full bg-(--brand-accent)/10 px-3 py-1 text-xs font-medium text-(--brand-accent-text)">
                {post.category}
              </span>
              <span className="flex items-center gap-1 text-sm text-(--text-tertiary)">
                <Clock className="h-3.5 w-3.5" />
                {post.readTime}
              </span>
            </div>

            <h1 className="mb-6 font-display text-3xl font-bold leading-tight text-(--text-primary) sm:text-4xl md:text-5xl">
              {post.title}
            </h1>

            <p className="mb-6 inline-flex rounded-xl border border-severity-warning/30 bg-severity-warning/10 px-3 py-2 text-xs font-medium text-severity-warning">
              Editorial note: sample article content for preview. Confirm all claims, metrics, and author details before publishing.
            </p>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-(--brand-accent)/20">
                <User className="h-5 w-5 text-(--brand-accent-text)" />
              </div>
              <div>
                <p className="text-sm font-medium text-(--text-primary)">{post.author.name}</p>
                <p className="text-xs text-(--text-tertiary)">{post.author.role} · {post.date}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* Content + TOC */}
      <section className="relative px-6 py-16">
        <div className="mx-auto flex max-w-6xl gap-12">
          {/* Main Content */}
          <article className="min-w-0 max-w-3xl flex-1">
            {renderContent(post.content)}
          </article>

          {/* TOC Sidebar */}
          {headings.length > 0 && (
            <aside className="hidden w-56 shrink-0 lg:block">
              <div className="sticky top-28">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
                  On this page
                </p>
                <nav className="flex flex-col gap-2">
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className={`text-sm transition-colors hover:text-(--brand-accent-text) ${
                        h.level === 3 ? "pl-3 text-(--text-tertiary)" : "text-(--text-secondary)"
                      }`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}
        </div>
      </section>

      <div className="section-divider" />

      {/* Author Card */}
      <section className="relative px-6 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--glass-5) bg-(--bg-surface) p-8 animate-enter">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/20 text-lg font-bold text-(--brand-accent-text)">
              {post.author.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <div>
              <p className="font-semibold text-(--text-primary)">{post.author.name}</p>
              <p className="mb-3 text-sm text-(--text-tertiary)">{post.author.role} at {SITE_CONFIG.name}</p>
              <p className="text-sm leading-relaxed text-(--text-secondary)">
                Passionate about building AI systems that augment rather than replace human judgement. Previously at Demo Employer A and Demo Employer B; now leading editorial for {SITE_CONFIG.name}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-6 py-16 text-center">
        <div className="mx-auto max-w-xl animate-enter">
          <h2 className="mb-4 font-display text-2xl font-bold text-(--text-primary)">
            Try {SITE_CONFIG.name} free for 14 days
          </h2>
          <p className="mb-8 text-(--text-secondary)">
            See how AI-powered content creation can transform your workflow.
          </p>
          <Link
            href="/register/"
            className="inline-flex items-center gap-2 rounded-xl bg-(--brand-accent) px-6 py-3 font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)"
          >
            Start Free Trial
          </Link>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
