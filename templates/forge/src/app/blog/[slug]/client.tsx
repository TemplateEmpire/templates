"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

type ContentBlock = {
  id: string;
  type: "paragraph" | "heading" | "code";
  text: string;
};

type PostData = {
  title: string;
  date: string;
  readTime: string;
  author: string;
  category: string;
  blocks: ContentBlock[];
};

const POSTS_BY_SLUG: Record<string, PostData> = {
  "platform-v2-announcement": {
    title: `Introducing ${SITE_CONFIG.name} v2: Edge-First APIs`,
    date: "January 15, 2025",
    readTime: "5 min read",
    author: "Sarah Whitmore",
    category: "Product",
    blocks: [
      {
        id: "intro",
        type: "paragraph",
        text: `Today we're announcing ${SITE_CONFIG.name} v2 - a complete rebuild of our API platform from the ground up. Every request now routes through our global edge network, delivering 23ms median response times across 18 regions worldwide.`,
      },
      { id: "heading-why", type: "heading", text: "Why we rebuilt everything" },
      {
        id: "single-region",
        type: "paragraph",
        text: `When we launched ${SITE_CONFIG.name} in 2022, we ran on a single-region architecture. It was simple, fast to iterate on, and served us well to our first 800 customers. But as our customers started deploying globally, the latency from a single US-East region became untenable.`,
      },
      {
        id: "approach",
        type: "paragraph",
        text: "We evaluated several approaches: multi-region replication, edge caching layers, and CDN-based routing. Ultimately, we chose to push our entire compute layer to the edge, running on a custom runtime that boots in under 5ms.",
      },
      {
        id: "code-example",
        type: "code",
        text: `const apiOrigin = "${new URL(SITE_CONFIG.api.baseUrl).origin}";\n\n// Before: Single region\nconst response = await fetch(new URL("/v1/events", apiOrigin).toString());\n// Latency: 180ms from Tokyo, 95ms from London\n\n// After: Edge-first\nconst response = await fetch(new URL("/v2/events", apiOrigin).toString());\n// Latency: 12ms from Tokyo, 8ms from London`,
      },
      { id: "heading-new", type: "heading", text: "What's new in v2" },
      {
        id: "features",
        type: "paragraph",
        text: "Beyond the infrastructure overhaul, v2 introduces several features our customers have been requesting: streaming responses for large payloads, native WebSocket support for real-time data, cursor-based pagination across all list endpoints, and a new batch API for high-throughput workloads.",
      },
      {
        id: "sdk",
        type: "paragraph",
        text: "The new TypeScript SDK (v3) takes full advantage of these improvements. Response types are inferred from the endpoint path. No codegen, no type assertions, just pure type safety from request to response.",
      },
      { id: "heading-migration", type: "heading", text: "Migration guide" },
      {
        id: "migration-info",
        type: "paragraph",
        text: "We've designed v2 to be backwards compatible with v1 for all core endpoints. The /v1 prefix will continue to work through 2026. To start using v2 features, update your SDK to version 3.x and change your base URL to /v2. Full migration guide is available in our documentation.",
      },
    ],
  },
  "webhook-reliability": {
    title: "Designing for reliable webhook delivery",
    date: "January 8, 2025",
    readTime: "8 min read",
    author: "Daniel Park",
    category: "Engineering",
    blocks: [
      {
        id: "intro",
        type: "paragraph",
        text: "Reliable webhook delivery is one of the hardest problems in distributed systems. Here's the architecture we've iterated on - 99.95% successful delivery across 42 million events.",
      },
      {
        id: "heading-architecture",
        type: "heading",
        text: "The retry architecture",
      },
      {
        id: "retries",
        type: "paragraph",
        text: "Our retry engine uses an exponential back-off strategy with jitter, starting at 5 seconds and maxing out at 24 hours. Each attempt is recorded in an append-only log so customers can inspect every delivery attempt.",
      },
      { id: "heading-dlq", type: "heading", text: "Dead letter queues" },
      {
        id: "dlq",
        type: "paragraph",
        text: `When all retries are exhausted, failed deliveries need a clear operational path. ${SITE_CONFIG.name} records final status, endpoint response bodies, and single-event retry controls so teams can fix issues without replaying a whole queue.`,
      },
    ],
  },
  "typescript-sdk-v3": {
    title: "TypeScript SDK v3: Full Type Inference",
    date: "December 20, 2024",
    readTime: "4 min read",
    author: "James Holloway",
    category: "Developer Tools",
    blocks: [
      {
        id: "intro",
        type: "paragraph",
        text: "We've rebuilt our TypeScript SDK from scratch using conditional types and template literal types. Every API response is now fully typed without any code generation step.",
      },
      { id: "heading-how", type: "heading", text: "How it works" },
      {
        id: "how",
        type: "paragraph",
        text: `The SDK infers response types directly from the endpoint path string. Call ${SITE_CONFIG.api.cliCommand}.get('/v2/events') and TypeScript knows the return type is EventList - no generics, no type assertions, no codegen.`,
      },
      {
        id: "code-example",
        type: "code",
        text: `// Type is inferred as EventList automatically\nconst events = await ${SITE_CONFIG.api.cliCommand}.get("/v2/events");\n\n// Type is inferred as WebhookEndpoint\nconst endpoint = await ${SITE_CONFIG.api.cliCommand}.get("/v2/webhooks/:id", {\n  params: { id: "wh_123" },\n});`,
      },
    ],
  },
  "api-design-principles": {
    title: "How we think about API design",
    date: "December 10, 2024",
    readTime: "3 min read",
    author: "Tom Kerr",
    category: "Engineering",
    blocks: [
      {
        id: "intro",
        type: "paragraph",
        text: `Good API design is mostly the art of removing surprises. The teams that trust ${SITE_CONFIG.name} need endpoints that behave consistently, paginate predictably, and fail with enough context to fix the issue quickly.`,
      },
      {
        id: "heading-what",
        type: "heading",
        text: "Consistency over cleverness",
      },
      {
        id: "what",
        type: "paragraph",
        text: "We try to make our endpoints boring. Every resource follows the same pagination model, the same error shape, and the same versioning rules. Cleverness in one corner of the API usually becomes friction everywhere else.",
      },
    ],
  },
  "rate-limiting-done-right": {
    title: "Rate Limiting Done Right with Token Buckets",
    date: "November 28, 2024",
    readTime: "6 min read",
    author: "Daniel Park",
    category: "Engineering",
    blocks: [
      {
        id: "intro",
        type: "paragraph",
        text: "Most rate limiters punish legitimate burst traffic. We built a token-bucket system that's fair, predictable, and lets your application burst when it needs to without hitting artificial walls.",
      },
      {
        id: "heading-problem",
        type: "heading",
        text: "The problem with fixed windows",
      },
      {
        id: "problem",
        type: "paragraph",
        text: "Fixed-window rate limiters create a thundering herd problem at window boundaries. If your limit resets at the top of every minute, clients will stampede to send requests the moment the window rolls over.",
      },
      {
        id: "heading-solution",
        type: "heading",
        text: "Token buckets to the rescue",
      },
      {
        id: "solution",
        type: "paragraph",
        text: "Token buckets refill continuously rather than resetting at fixed intervals. This smooths out traffic patterns naturally and allows short bursts without penalizing the client.",
      },
    ],
  },
  "cli-v1": {
    title: `${SITE_CONFIG.name} CLI: Deploy from Your Terminal`,
    date: "November 15, 2024",
    readTime: "3 min read",
    author: "Sarah Whitmore",
    category: "Product",
    blocks: [
      {
        id: "intro",
        type: "paragraph",
        text: `Today we're shipping the ${SITE_CONFIG.name} CLI: a single command-line tool to manage your entire ${SITE_CONFIG.name} workflow. Create projects, manage API keys, deploy endpoints, and tail logs without leaving your terminal.`,
      },
      { id: "heading-install", type: "heading", text: "Getting started" },
      {
        id: "install",
        type: "code",
        text: `npm install -g ${SITE_CONFIG.api.sdkPackage}-cli\n${SITE_CONFIG.api.cliCommand} login\n${SITE_CONFIG.api.cliCommand} deploy`,
      },
      { id: "heading-features", type: "heading", text: "What you can do" },
      {
        id: "features",
        type: "paragraph",
        text: "The CLI supports project scaffolding, API key rotation, endpoint deployment, real-time log tailing, and webhook testing, all from a single binary with shell completions for bash, zsh, and fish.",
      },
    ],
  },
};

const FALLBACK_POST: PostData = {
  title: "Blog Post",
  date: "2025",
  readTime: "3 min read",
  author: `${SITE_CONFIG.name} Team`,
  category: "General",
  blocks: [
    {
      id: "intro",
      type: "paragraph",
      text: "We could not find that article. Browse the blog archive for the latest engineering notes, product updates, and developer platform guides.",
    },
  ],
};

export function BlogPostClient({ slug }: { slug: string }) {
  const POST = POSTS_BY_SLUG[slug] ?? FALLBACK_POST;
  const CONTENT_BLOCKS = POST.blocks;
  return (
    <>
      <SiteHeader />

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
        <MotionSection variants={smoothStagger} initial="hidden" animate="visible">
          <MotionDiv variants={smoothFadeUp}>
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 text-sm text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to blog
            </Link>
          </MotionDiv>

          <MotionDiv variants={smoothFadeUp} className="mt-8">
            <span className="text-sm font-medium text-[var(--brand-accent)]">{POST.category}</span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">{POST.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[var(--text-tertiary)]">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                {POST.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {POST.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {POST.readTime}
              </span>
            </div>
          </MotionDiv>

          <MotionDiv variants={smoothFadeUp} className="mt-12 space-y-6">
            {CONTENT_BLOCKS.map((block) => {
              if (block.type === "heading") {
                return (
                  <h2 key={block.id} className="mt-10 text-xl font-bold text-[var(--text-primary)]">
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "code") {
                return (
                  <div key={block.id} className="overflow-hidden rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
                    <pre className="overflow-x-auto p-4">
                      <code className="font-mono text-[13px] leading-relaxed text-[var(--text-secondary)]">{block.text}</code>
                    </pre>
                  </div>
                );
              }
              return (
                <p key={block.id} className="text-base leading-relaxed text-[var(--text-secondary)]">
                  {block.text}
                </p>
              );
            })}
          </MotionDiv>

          <MotionDiv variants={smoothFadeUp} className="mt-16 border-t border-[var(--border-primary)] pt-8">
            <Link href="/blog/" className="text-sm text-[var(--brand-accent)] underline">
              &larr; Back to all posts
            </Link>
          </MotionDiv>
        </MotionSection>
      </main>

      <SiteFooter />
    </>
  );
}
