/* DEMO_CONTENT
 * All blog post metadata and content below is sample data for Tendholt.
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
 * Blog post metadata used by both the listing and detail pages.
 * Categories here are the single source of truth.
 */
export const POSTS: BlogPostMeta[] = [
  {
    slug: "how-to-reduce-no-shows",
    title: "How to reduce no-shows without chasing clients",
    excerpt:
      "An empty slot is hard to refill when you work alone. Here's how automated reminders, deposits and a rebooking flow help.",
    category: "Business Tips",
    date: "Apr 10, 2026",
    readTime: "2 min read",
    featured: true,
  },
  {
    slug: "from-whatsapp-to-tendholt",
    title: "From WhatsApp to Tendholt: a worked example",
    excerpt:
      "Sunday evenings spent confirming next week's bookings over WhatsApp? Here's what moving them to a booking page looks like.",
    category: "Guides",
    date: "Mar 25, 2026",
    readTime: "2 min read",
    featured: false,
  },
  {
    slug: "setting-up-your-booking-page",
    title: "Setting up your Tendholt booking page step by step",
    excerpt:
      "A complete walkthrough: add your services, set your availability, customise your page, and share your link with clients.",
    category: "Tutorial",
    date: "Mar 15, 2026",
    readTime: "2 min read",
    featured: false,
  },
  {
    slug: "loyalty-tiers-for-small-businesses",
    title: "How loyalty tiers build repeat business for solo service providers",
    excerpt:
      "Loyalty programmes were once only for big brands. Here's how a simple version can work for an independent business.",
    category: "Business Tips",
    date: "Mar 5, 2026",
    readTime: "2 min read",
    featured: false,
  },
  {
    slug: "product-update",
    title: "Product update: SMS reminders, loyalty tiers, and mobile improvements",
    excerpt:
      "SMS reminders on the Pro plan, Bronze / Silver / Gold loyalty tiers, and a rebuilt mobile booking flow.",
    category: "Product News",
    date: "Feb 20, 2026",
    readTime: "2 min read",
    featured: false,
  },
  {
    slug: "growing-your-dog-grooming-business",
    title: "Growing a dog grooming business: 5 things to try",
    excerpt:
      "From recurring slots to per-pet notes, five practical ideas for a steadier diary.",
    category: "Guides",
    date: "Feb 8, 2026",
    readTime: "2 min read",
    featured: false,
  },
];

/** All unique categories derived from post data. */
export const ALL_CATEGORIES = [
  "All",
  ...Array.from(new Set(POSTS.map((p) => p.category))),
] as const;

/** All slugs for static generation. */
export const ALL_SLUGS = POSTS.map((p) => p.slug);
