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
    slug: "dynamic-pricing-playbook",
    title: "The dynamic pricing playbook for short-stay hosts",
    excerpt:
      "Move from fixed nightly rates to demand-driven pricing. We unpack the four signals that should drive every rate adjustment and how to operationalise them across multiple channels.",
    category: "Revenue Strategy",
    date: "Apr 28, 2026",
    readTime: "9 min read",
    featured: true,
  },
  {
    slug: "channel-sync-survival-guide",
    title: "Channel sync survival guide: avoiding double bookings at scale",
    excerpt:
      "When you list across Airbnb, Booking.com, VRBO, and direct, even a 30-second sync gap can cost you a guest. Here's how rate parity, calendar push, and conflict resolution actually work.",
    category: "Channel Manager",
    date: "Apr 14, 2026",
    readTime: "7 min read",
    featured: false,
  },
  {
    slug: "guest-messaging-templates",
    title: "Guest messaging templates that read like a concierge, not a script",
    excerpt:
      "From booking confirmation to checkout follow-up: nine messages that consistently lift review scores and reduce inbound questions, with the variable hooks our hosts swear by.",
    category: "Guest Experience",
    date: "Mar 30, 2026",
    readTime: "6 min read",
    featured: false,
  },
  {
    slug: "short-stay-regulation-roundup-q1",
    title: "Short-stay regulation roundup: what changed in Q1 2026",
    excerpt:
      "New registration regimes in Lisbon, Barcelona, and New York City. We summarise what's enforceable now, what's coming, and the operational changes hosts need to make this quarter.",
    category: "Industry News",
    date: "Mar 18, 2026",
    readTime: "8 min read",
    featured: false,
  },
  {
    slug: "revenue-uplift-case-study",
    title: "How one host added 22% revenue without raising base rates",
    excerpt:
      "A 14-property portfolio in coastal Portugal walks through the channel-mix shift, lead-time forecasting, and length-of-stay rules that quietly compounded over six months.",
    category: "Revenue Strategy",
    date: "Mar 4, 2026",
    readTime: "11 min read",
    featured: false,
  },
  {
    slug: "housekeeping-at-multi-property-scale",
    title: "Housekeeping at multi-property scale: from chaos to choreography",
    excerpt:
      "Running cleans across 25 units, three turnover windows, and two cleaning crews. The scheduling rules, status board patterns, and edge-case escalations that keep occupancy high without burning out the team.",
    category: "Hosting Tips",
    date: "Feb 20, 2026",
    readTime: "8 min read",
    featured: false,
  },
];

/** All unique categories derived from post data. */
export const ALL_CATEGORIES = ["All", ...Array.from(new Set(POSTS.map((p) => p.category)))] as const;

/** Emoji map for every category used in the data. */
export const CATEGORY_EMOJI: Record<string, string> = {
  "Revenue Strategy": "📈",
  "Channel Manager": "🔁",
  "Guest Experience": "💬",
  "Industry News": "🌍",
  "Hosting Tips": "🏡",
};

/** All slugs for static generation. */
export const ALL_SLUGS = POSTS.map((p) => p.slug);
