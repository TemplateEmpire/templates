/* DEMO_CONTENT
 * All blog post metadata and content below is sample data.
 * Replace titles, categories, and content with your own.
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
    slug: "getting-started-guide",
    title: "Run your first tournament: a complete walkthrough",
    excerpt: "From creating an event to publishing the bracket and embedding the stream. Set up your first Rift tournament in under 15 minutes.",
    category: "Tutorial",
    date: "Apr 18, 2026",
    readTime: "8 min read",
    featured: true,
  },
  {
    slug: "product-update-q1",
    title: "Q1 release notes: bracket presets, dispute audit log, caster overlays",
    excerpt: "What we shipped this quarter, Swiss-format brackets, dispute audit trail, caster overlay generator, and a peek at the Pro League roadmap.",
    category: "Product Updates",
    date: "Apr 02, 2026",
    readTime: "6 min read",
    featured: false,
  },
  {
    slug: "engineering-best-practices",
    title: "Inside the bracket engine: how Rift handles 1,000-player events",
    excerpt: "A behind-the-scenes look at the realtime bracket engine, websocket fan-out, conflict-free score resolution, and 99.99% uptime during major finals.",
    category: "Engineering",
    date: "Mar 21, 2026",
    readTime: "10 min read",
    featured: false,
  },
];

/** All unique categories derived from post data. */
export const ALL_CATEGORIES = ["All", ...Array.from(new Set(POSTS.map((p) => p.category)))] as const;

/** Emoji map for every category used in the data. */
export const CATEGORY_EMOJI: Record<string, string> = {
  Engineering:       "⚡",
  "Product Updates": "🛠",
  "Meta Analysis":   "📊",
  "Tournament Recaps": "🏆",
  Tutorial:          "📖",
};

/** All slugs for static generation. */
export const ALL_SLUGS = POSTS.map((p) => p.slug);
