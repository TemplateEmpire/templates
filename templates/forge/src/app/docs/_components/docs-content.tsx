"use client";

import { ChevronRight, Info, ExternalLink } from "lucide-react";
import { CodeBlock } from "./code-block";
import { QUICKSTART_CODE, EXAMPLE_REQUEST, EXAMPLE_RESPONSE, POPULAR_GUIDES, DOC_SECTIONS } from "./docs-data";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

type ArticleMeta = { slug: string; label: string; sectionTitle: string };

function lookupArticle(slug: string): ArticleMeta {
  for (const section of DOC_SECTIONS) {
    const match = section.articles.find((a) => a.slug === slug);
    if (match) {
      return {
        slug: match.slug,
        label: match.label,
        sectionTitle: section.title,
      };
    }
  }
  return {
    slug: "quickstart",
    label: "Quickstart",
    sectionTitle: "Getting Started",
  };
}

export function DocsContent({ activeSlug }: { activeSlug: string }) {
  const article = lookupArticle(activeSlug);

  if (article.slug === "quickstart") {
    return <QuickstartArticle />;
  }

  return <GuideArticle article={article} />;
}

function Breadcrumb({ article }: { article: ArticleMeta }) {
  return (
    <div className="flex items-center gap-1.5 text-sm text-[var(--text-tertiary)]">
      <span>Docs</span>
      <ChevronRight aria-hidden="true" className="h-3 w-3" />
      <span>{article.sectionTitle}</span>
      <ChevronRight aria-hidden="true" className="h-3 w-3" />
      <span className="text-[var(--text-primary)]">{article.label}</span>
    </div>
  );
}

function GuideArticle({ article }: { article: ArticleMeta }) {
  const checklist = [
    `${article.label} concepts and production defaults`,
    "Authentication, audit logging, and request tracing touchpoints",
    "Operational checks to run before enabling the workflow for customers",
  ];

  return (
    <div className="space-y-10">
      <Breadcrumb article={article} />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">{article.label}</h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          This guide explains how {SITE_CONFIG.name} handles {article.label.toLowerCase()} in the {article.sectionTitle.toLowerCase()}{" "}
          workflow, with the same conventions used across the dashboard preview and SDK examples.
        </p>
      </div>

      <div role="note" className="flex items-start gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-3">
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
        <div className="text-sm text-[var(--text-secondary)]">
          <p>
            <strong className="text-[var(--text-primary)]">Implementation pattern.</strong> Each workflow uses scoped API keys, typed
            responses, request logs, and audit events so teams can debug from code sample to production trace.
          </p>
          <p className="mt-2 text-xs text-[var(--text-tertiary)]">
            Section: <span className="font-mono text-[var(--text-secondary)]">{article.sectionTitle}</span>
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-dashed border-[var(--border-primary)] bg-[var(--bg-surface)]/50 p-6">
        <h2 className="mb-2 text-base font-semibold text-[var(--text-primary)]">What this guide covers</h2>
        <p className="mb-4 text-sm text-[var(--text-secondary)]">
          Use this article as the working reference for configuring the feature in a production-like Forge workspace:
        </p>
        <ol className="space-y-2 text-sm text-[var(--text-secondary)]">
          {checklist.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <ChevronRight aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
              {item}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function QuickstartArticle() {
  const article: ArticleMeta = {
    slug: "quickstart",
    label: "Quickstart",
    sectionTitle: "Getting Started",
  };
  return (
    <div className="space-y-12">
      <Breadcrumb article={article} />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">Quickstart</h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          Get up and running with {SITE_CONFIG.name} in under 5 minutes. Install the SDK, configure your API key, and make your first
          request.
        </p>
      </div>

      {/* Step 1: Install */}
      <div>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] font-mono text-xs font-semibold text-[var(--brand-accent)]">
            1
          </span>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Install & configure</h2>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          Install the {SITE_CONFIG.name} SDK from npm and set your API key as an environment variable. You can find your key in the{" "}
          <span className="text-[var(--brand-accent)]">Dashboard → API Keys</span> section.
        </p>
        <CodeBlock code={QUICKSTART_CODE} filename="terminal" language="bash" />
      </div>

      {/* Step 2: First request */}
      <div>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] font-mono text-xs font-semibold text-[var(--brand-accent)]">
            2
          </span>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Make your first request</h2>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          Use the SDK to list your API keys and create a webhook. All methods return typed responses with full IntelliSense support.
        </p>
        <CodeBlock code={EXAMPLE_REQUEST} filename="index.ts" language="typescript" />
      </div>

      {/* Step 3: Response */}
      <div>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] font-mono text-xs font-semibold text-[var(--brand-accent)]">
            3
          </span>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Handle the response</h2>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          Every API response follows a consistent structure. Resources include timestamps, unique IDs, and related metadata.
        </p>
        <CodeBlock code={EXAMPLE_RESPONSE} filename="response.json" language="json" />
      </div>

      {/* Popular guides */}
      <div>
        <h2 className="mb-1 font-mono text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent)]">Popular guides</h2>
        <p className="mb-6 text-sm text-[var(--text-tertiary)]">Common workflows and integrations</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {POPULAR_GUIDES.map((guide) => (
            <div
              key={guide.title}
              className="group flex items-start gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--brand-accent-muted)]"
            >
              <div className="flex-1">
                <span className="inline-block rounded-full bg-[var(--brand-accent)]/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--brand-accent)]">
                  {guide.tag}
                </span>
                <h3 className="mt-2 text-sm font-medium text-[var(--text-primary)]">{guide.title}</h3>
              </div>
              <ExternalLink
                aria-hidden="true"
                className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Next steps */}
      <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-2 text-base font-semibold text-[var(--text-primary)]">Next steps</h2>
        <ul className="space-y-2">
          {[
            "Explore the full API Reference for every endpoint and parameter",
            "Set up Webhooks to receive real-time events",
            "Review team access controls and API key scopes",
            "Browse SDK documentation for your preferred language",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
              <ChevronRight aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
