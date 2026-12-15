/* DEMO_CONTENT */
/*
 * All blog post metadata in this file is placeholder. Before launch,
 * developers MUST replace:
 *   - Every post's slug, title, excerpt, category, date, and readTime
 *   - Fictional customer placeholders used in excerpts
 *   - Featured-flag assignments to reflect your actual editorial picks
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
import { SITE_CONFIG } from "@/lib/site-config";

export interface BlogPostMeta {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  featured: boolean;
}

export interface BlogPostDetail {
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: { name: string; role: string };
  content: string[];
}

/**
 * Canonical blog post metadata used by both the listing and detail pages.
 * Categories here are the single source of truth.
 */
export const POSTS: BlogPostMeta[] = [
  {
    slug: "building-rag-pipelines-at-scale",
    title: "Designing RAG pipelines for fast-moving content teams",
    excerpt: `How ${SITE_CONFIG.name} keeps retrieval context close to the writing surface without slowing editorial review.`,
    category: "Engineering",
    date: "Feb 28, 2025",
    readTime: "12 min read",
    featured: true,
  },
  {
    slug: "brand-voice-ai",
    title: "How brand-voice AI keeps every launch sounding like one team",
    excerpt: `A practical look at voice profiles, source documents, and review loops inside ${SITE_CONFIG.name}.`,
    category: "AI & ML",
    date: "Feb 21, 2025",
    readTime: "8 min read",
    featured: false,
  },
  {
    slug: "launching-the-api-platform",
    title: `${SITE_CONFIG.name} launches an API platform for content operations`,
    excerpt: "A product-update template covering API availability, workflow integrations, and what teams can build next.",
    category: "Company",
    date: "Feb 14, 2025",
    readTime: "5 min read",
    featured: false,
  },
  {
    slug: "prompt-engineering-for-content-teams",
    title: "Prompt patterns for content teams that need publish-ready drafts",
    excerpt: "A guide to briefing, reviewing, and refining AI-assisted writing without losing editorial judgment.",
    category: "Tutorial",
    date: "Feb 7, 2025",
    readTime: "10 min read",
    featured: false,
  },
  {
    slug: "llm-cost-optimization",
    title: "A practical playbook for keeping AI content workflows efficient",
    excerpt: "How teams can pair model routing, caching, and review queues to keep quality high without runaway spend.",
    category: "Engineering",
    date: "Jan 31, 2025",
    readTime: "11 min read",
    featured: false,
  },
  {
    slug: "ai-content-ethics",
    title: "Writing an AI content policy your team will actually follow",
    excerpt: "The review rules, source checks, and escalation paths that keep AI-assisted publishing accountable.",
    category: "Company",
    date: "Jan 24, 2025",
    readTime: "7 min read",
    featured: false,
  },
  {
    slug: "multilingual-ai-challenges",
    title: "What multilingual AI changes about brand consistency",
    excerpt: "A framework for keeping terminology, tone, and approvals consistent across regional launch teams.",
    category: "Engineering",
    date: "Jan 10, 2025",
    readTime: "9 min read",
    featured: false,
  },
];

/** All unique categories derived from post data. */
export const ALL_CATEGORIES = ["All", ...Array.from(new Set(POSTS.map((p) => p.category)))] as const;

/** Emoji map for every category used in the data. */
export const CATEGORY_EMOJI: Record<string, string> = {
  Engineering: "⚡",
  "AI & ML": "🧠",
  Product: "🚀",
  Company: "🏢",
  Tutorial: "📖",
  "Case Study": "📊",
};

/** All slugs for static generation. */
export const ALL_SLUGS = POSTS.map((p) => p.slug);
