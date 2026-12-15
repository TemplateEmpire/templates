/* DEMO_CONTENT
 * All blog post metadata and content below is sample data for Mise Food & Beverage.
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
 * Canonical blog post metadata used by both the listing and detail pages.
 * Categories here are the single source of truth.
 */
export const POSTS: BlogPostMeta[] = [
  {
    slug: "no-show-reduction-playbook",
    title: "The no-show reduction playbook: how to cut no-shows by 18%",
    excerpt:
      "No-shows quietly burn revenue and operator trust. Here is the four-stage playbook (confirmation cadence, waitlist auto-fill, deposit policy, and channel selection) that pays for itself in a fortnight.",
    category: "Operations",
    date: "Apr 22, 2026",
    readTime: "8 min read",
    featured: true,
  },
  {
    slug: "menu-engineering-with-mise",
    title: "Menu engineering 101: spot your stars before the season turns",
    excerpt:
      "Stars, plowhorses, puzzles, dogs. The classic four-quadrant model still works, but only if your data is honest. Here is how to read the cover analytics and reprice with confidence.",
    category: "Menu Trends",
    date: "Apr 8, 2026",
    readTime: "10 min read",
    featured: false,
  },
  {
    slug: "kitchen-display-onboarding",
    title: "Onboarding the kitchen display: a 30-minute setup, ready for service",
    excerpt:
      "We walk through the multi-station setup (Grill, Larder, Pastry, Drinks) plus countdown thresholds and ticket-routing rules. Designed to take under thirty minutes from blank to live.",
    category: "Tutorial",
    date: "Mar 19, 2026",
    readTime: "6 min read",
    featured: false,
  },
  {
    slug: "multi-venue-rollout",
    title: "Multi-venue rollouts: what we learned shipping to 30+ groups",
    excerpt:
      "Central menu sync, role-based access, and group-level reporting are the easy part. Operator buy-in is the hard part. Here is the field-tested rollout playbook.",
    category: "Industry News",
    date: "Feb 28, 2026",
    readTime: "9 min read",
    featured: false,
  },
];

/** All unique categories derived from post data. */
export const ALL_CATEGORIES = ["All", ...Array.from(new Set(POSTS.map((p) => p.category)))] as const;

/** Emoji map for every category used in the data. */
export const CATEGORY_EMOJI: Record<string, string> = {
  Operations: "🍴",
  "Menu Trends": "📋",
  Tutorial: "📖",
  "Industry News": "📰",
  Company: "🏢",
};

/** All slugs for static generation. */
export const ALL_SLUGS = POSTS.map((p) => p.slug);
