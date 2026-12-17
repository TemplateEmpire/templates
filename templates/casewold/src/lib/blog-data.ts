/* DEMO_CONTENT
 * All blog post metadata and content below is sample data for Casewold.
 * Replace titles, categories, and content with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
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
 * Blog post metadata used by both the listing and detail pages.
 * Categories here are the single source of truth.
 */
export const POSTS: BlogPostMeta[] = [
  {
    slug: "ledes-billing-guide",
    title: "The complete guide to LEDES billing for law firms",
    excerpt:
      "LEDES 1998B and LEDES 2000 are the industry standard for electronic invoicing. Here is everything you need to know to submit compliant invoices to corporate clients.",
    category: "Billing",
    date: "Apr 20, 2026",
    readTime: "3 min read",
    featured: true,
  },
  {
    slug: "conflict-check-best-practices",
    title: "Conflict of interest checking: what every firm should do before intake",
    excerpt:
      "A missed conflict check can cost a firm its licence. Here is how to build a process that catches every potential conflict before it becomes a problem.",
    category: "Practice Management",
    date: "Apr 5, 2026",
    readTime: "3 min read",
    featured: false,
  },
  {
    slug: "matter-pipeline-kanban",
    title: "Why Kanban is the right model for matter management",
    excerpt:
      "A board shows every matter and its stage at a glance. We explain how we designed the matter Kanban.",
    category: "Product",
    date: "Mar 18, 2026",
    readTime: "3 min read",
    featured: false,
  },
  {
    slug: "time-capture-habits",
    title: "Seven time-capture habits for law firms",
    excerpt:
      "Time recorded at the point of work is more complete. Seven small habits that make it routine.",
    category: "Practice Management",
    date: "Mar 1, 2026",
    readTime: "3 min read",
    featured: false,
  },
  {
    slug: "document-vault-setup",
    title: "Setting up your document vault: a 15-minute guide",
    excerpt:
      "Get your document vault organised by matter type in under fifteen minutes. We walk through naming conventions, matter-linked filing, and version history.",
    category: "Tutorial",
    date: "Feb 12, 2026",
    readTime: "3 min read",
    featured: false,
  },
  {
    slug: "law-firm-profitability-reports",
    title: "Which reports actually matter for law firm profitability",
    excerpt:
      "Revenue, realisation rate, utilisation, and matter P&L. We explain what each number means and which ones to act on.",
    category: "Billing",
    date: "Jan 28, 2026",
    readTime: "3 min read",
    featured: false,
  },
];

/** All unique categories derived from post data. */
export const ALL_CATEGORIES = ["All", ...Array.from(new Set(POSTS.map((p) => p.category)))] as const;

/** All slugs for static generation. */
export const ALL_SLUGS = POSTS.map((p) => p.slug);
