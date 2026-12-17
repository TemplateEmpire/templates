/* DEMO_CONTENT
 * All blog post content is sample text for Tendholt — Service Business CRM.
 * Replace with your own articles before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
import type { Metadata } from "next";
import { BlogPostClient } from "./blog-post-client";
import { ALL_SLUGS, type BlogPostDetail } from "@/lib/blog-data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return {
    alternates: { canonical: `/blog/${slug}/` },
  };
}

const POSTS: Record<string, BlogPostDetail> = {
  "how-to-reduce-no-shows": {
    title: "How to reduce no-shows without chasing clients",
    category: "Business Tips",
    date: "Apr 10, 2026",
    readTime: "2 min read",
    author: { name: "Rachel Thorne", role: "Founder, Tendholt" },
    content: [
      "## Why no-shows hurt independent businesses",
      "When a 60-minute slot empties at short notice, a chain salon can fill it with a walk-in. A solo business usually can't. There's nobody waiting in the lobby, so the time is simply gone.",
      "## The three-lever approach",
      "Three settings work together here: automated reminders, deposit holds on first-time bookings, and a one-tap rebook flow when a cancellation does happen.",
      "### Lever 1: Reminders that actually fire",
      "Email reminder 24 hours before, SMS reminder 1 hour before. Reminders only work if they arrive before the friction window. Plenty of no-shows are simply forgotten appointments. Tendholt's defaults are tuned for service businesses; customise them in Settings → Reminders.",
      "### Lever 2: Deposits on new clients",
      "A small refundable deposit (20% is a sensible starting point) on first-time bookings filters out the casual no-shows without scaring off committed clients. Returning clients in good standing book without a deposit. Tendholt handles this automatically with Stripe.",
      "### Lever 3: One-tap rebook on cancellation",
      "When a cancellation comes in, Tendholt shows the freed slot to your waitlist and your three top regulars instantly. The sooner people hear about the slot, the better the chance of filling it.",
      "## What to expect",
      "Note your no-show rate before you change anything, then turn on one lever at a time and compare month by month in Analytics. SMS reminders need the Pro plan; email reminders and deposits work on every plan.",
    ],
  },
  "from-whatsapp-to-tendholt": {
    title: "From WhatsApp to Tendholt: a worked example",
    category: "Guides",
    date: "Mar 25, 2026",
    readTime: "2 min read",
    author: { name: "Tendholt team", role: "Guides" },
    content: [
      "## The Sunday-evening problem",
      "Picture Priya, who runs a massage practice from a treatment room in north London. She takes every booking through WhatsApp. Sunday evenings go on confirming the next week's slots, copy-pasting confirmations, manually recording payments in a notebook, and sending reminders the night before each appointment.",
      "## The switch",
      "Moving over means entering four things: services, prices, availability and a payment processor. Nothing else is needed before the first online booking.",
      "## What changes",
      "Confirmations and reminders go out without her. Payments are recorded against the booking, not in a notebook. Review requests follow each visit, and loyalty tiers track themselves.",
      "## How to make the move",
      "Don't over-engineer the switch. Move your services across, share the booking link with your top 20 clients, and let the next month's bookings come in via Tendholt. Keep WhatsApp open for questions, and point new requests at the link.",
    ],
  },
  "setting-up-your-booking-page": {
    title: "Setting up your Tendholt booking page step by step",
    category: "Tutorial",
    date: "Mar 15, 2026",
    readTime: "2 min read",
    author: { name: "Tendholt team", role: "Documentation" },
    content: [
      "## What you'll have at the end",
      "A live booking page on your own URL, with services, prices, availability, deposit handling via Stripe, and automatic confirmation emails firing for every booking.",
      "## Step 1: Add your services",
      "Settings → Services. List every treatment with its duration and price. Group related services into categories. Toggle online-bookable on or off per service. Bundles can be created here too.",
      "## Step 2: Set your availability",
      "Settings → Hours. Set your default working hours, then override individual days for holidays, training, or admin blocks. Recurring exceptions (closed every other Friday, for example) are first-class.",
      "## Step 3: Connect Stripe",
      "Settings → Payments. Connect your Stripe account in one click. Choose whether to take deposits at booking, the full balance on the day, or both. Tendholt handles tipping at checkout.",
      "## Step 4: Customise your booking page",
      "Settings → Booking page. Upload a photo, choose accent colours, write a short intro, link your social profiles. The page is mobile-first by default, so clients can book from their phone.",
      "## Step 5: Share the link",
      "Add it to your Instagram bio, Google Business profile, email signature, and any local directory listing. WhatsApp clients can be redirected to the link with a one-message bulk send.",
    ],
  },
  "loyalty-tiers-for-small-businesses": {
    title: "How loyalty tiers build repeat business for solo service providers",
    category: "Business Tips",
    date: "Mar 5, 2026",
    readTime: "2 min read",
    author: { name: "Rachel Thorne", role: "Founder, Tendholt" },
    content: [
      "## Loyalty isn't just for chains",
      "The big-brand version of a loyalty programme (points, tiers, redemption) feels heavy for an independent business. But the underlying behaviour is universal: regulars notice when you notice them. Tendholt's loyalty tiers are designed to surface that recognition without adding admin.",
      "## How Tendholt's tiers work",
      "Every client gets a Bronze / Silver / Gold badge based on visit count and lifetime spend (the thresholds are configurable). The badge appears on their profile, in your daily booking list, and in their booking confirmation email.",
      "## What changes",
      "Two things, both small. First, you greet Gold clients by name without thinking. Second, the badge itself becomes a status signal. Clients can see how close they are to the next tier, which gives them a reason to come back.",
      "## Setup",
      "Settings → Loyalty. Three thresholds, one tap each. The system backfills tiers from existing visit history so your established regulars don't start at Bronze.",
    ],
  },
  "product-update": {
    title: "Product update: SMS reminders, loyalty tiers, and mobile improvements",
    category: "Product News",
    date: "Feb 20, 2026",
    readTime: "2 min read",
    author: { name: "Tendholt team", role: "Product" },
    content: [
      "## What we shipped",
      "Three main features, plus smaller improvements across calendar, payments, and the mobile booking flow.",
      "## SMS reminders (Pro)",
      "1-hour-before SMS reminders are now available on every Pro plan. Compose templates from Settings → Reminders.",
      "## Loyalty tiers: Bronze / Silver / Gold",
      "Auto-tiered based on visit count and lifetime spend. Badges show on client profiles, booking confirmations, and your daily list. Configurable thresholds in Settings → Loyalty.",
      "## Mobile booking flow",
      "Rewritten end-to-end. Fewer steps between opening the link and a confirmed booking, with larger touch targets throughout.",
      "## What's next",
      "Recurring weekly slots for dog groomers and home service businesses, package check-ins, and a new review-response composer. Roadmap board shipping with the next release.",
    ],
  },
  "growing-your-dog-grooming-business": {
    title: "Growing a dog grooming business: 5 things to try",
    category: "Guides",
    date: "Feb 8, 2026",
    readTime: "2 min read",
    author: { name: "Tendholt team", role: "Guides" },
    content: [
      "## The five levers",
      "None of these five ideas is surprising. The value comes from doing all of them at once.",
      "## 1: Recurring slots",
      "Many coats need a regular 4-week or 6-week rhythm. Offering a recurring slot at booking time (\"book your next four sessions now\") gives regulars their usual time and removes the rebook conversation.",
      "## 2: Per-pet notes",
      "Coat type, last clip length, behaviour around dryers, treats they like. Two minutes of notes saves guessing on the next visit.",
      "## 3: Pickup / drop-off windows",
      "Tight, named windows (rather than open-ended \"any time after 2\") work better for both sides. Tendholt's slot-based booking enforces this without feeling rigid.",
      "## 4: Star rating capture",
      "Ask for a Google review at the end of every visit. Tendholt's review-aggregation feed shows you the result in your dashboard without you having to chase across tabs.",
      "## 5: Neighbourhood clusters",
      "Word of mouth often travels within the same postcode. Track which neighbourhood each new client came from; referrers compound.",
    ],
  },
};

export function generateStaticParams() {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS[slug];

  if (!post) {
    // Every slug emitted by blog-data.ts has a corresponding entry in POSTS
    // above, so this fallback should never render in production. Kept as a
    // safety net in case a developer adds a slug to blog-data.ts and forgets to
    // wire its body — they get an obvious "configure-me" page rather than
    // the kit silently 404'ing.
    return <BlogPostClient post={{
      title: slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
      category: "Article",
      date: "",
      readTime: "",
      author: { name: "Tendholt team", role: "Editorial" },
      content: [
        "## Body not yet configured",
        "This article slug exists in `src/lib/blog-data.ts` but no body has been added in `src/app/blog/[slug]/page.tsx`. Add an entry under that slug to populate the post.",
      ],
    }} />;
  }

  return <BlogPostClient post={post} />;
}
