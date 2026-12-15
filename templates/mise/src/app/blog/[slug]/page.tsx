/* DEMO_CONTENT
 * All blog post content is sample text for demonstration purposes.
 * Replace with your own articles before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { BlogPostClient } from "./blog-post-client";
import { ALL_SLUGS, type BlogPostDetail } from "@/lib/blog-data";

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  return { alternates: { canonical: `/blog/${slug}/` } };
}

const POSTS: Record<string, BlogPostDetail> = {
  "no-show-reduction-playbook": {
    title: "The no-show reduction playbook: how to cut no-shows by 18%",
    category: "Operations",
    date: "Apr 22, 2026",
    readTime: "8 min read",
    author: { name: "Linnea Forsberg", role: "VP of Product, Mise" },
    content: [
      "## Why no-shows hurt more than you think",
      "A 10% no-show rate on a 60-cover Saturday looks like 6 empty seats. The real damage is bigger: every walk-in turned away, every kitchen tab opened-then-closed, every front-of-house minute spent re-allocating tables. The downstream cost of a no-show is usually 2–3x the cover value.",
      "## Stage 1: Confirmation cadence",
      "The single highest-impact change is a confirmation cadence: a polite SMS at booking, a second one 24 hours out, and a final 2-hour text on the day. Sounds basic. Most venues run two of the three. The 18% reduction quoted in our stats bar comes from venues running all three reliably.",
      "## Stage 2: Waitlist auto-fill",
      "Cancellations are an opportunity. The waitlist auto-fill flow opens the slot to the next party in queue with a one-tap accept, all under a minute. Mise turns 30% of cancellations into recovered cover-throughput within the same service.",
      "## Stage 3: Deposit policy",
      "Deposits are controversial. Done badly they alienate guests; done right they pre-commit only the parties that already wanted to come. Our recommendation: deposits on parties of 6+, on Friday/Saturday peak slots, on holiday weeks. That's it.",
      "## Stage 4: Channel selection",
      "Some channels carry higher no-show rates than others. Look at 90-day data and rate-control aggregator listings that consistently underperform. Direct bookings (your own widget, your own waitlist) almost always beat aggregator no-show rates by 4–6 points.",
      "## What to measure",
      "Track no-show rate by channel, by daypart, by party size, and by lead time. The numbers will tell you where the leakage actually is. The four-stage playbook above takes about a fortnight to implement; most venues see the headline drop in the first month.",
    ],
  },
  "menu-engineering-with-mise": {
    title: "Menu engineering 101: spot your stars before the season turns",
    category: "Menu Trends",
    date: "Apr 8, 2026",
    readTime: "10 min read",
    author: { name: "Sofia Lambert", role: "CEO & Co-founder, Mise" },
    content: [
      "## The four quadrants",
      "Menu engineering plots every dish on a 2×2 of popularity vs profitability. The four quadrants are: Stars (high pop, high profit), Plowhorses (high pop, low profit), Puzzles (low pop, high profit), and Dogs (low pop, low profit). Most operators recognise the framework. Few apply it well.",
      "## Get the data right first",
      "The single most common error is using gross margin instead of contribution margin. Gross margin uses your standard food cost ratio; contribution margin uses the actual recipe cost minus the actual sale price. The numbers diverge wildly on dishes with seasonal ingredients or high-modifier-count plates. Mise tracks both: use contribution margin.",
      "## What to do with each quadrant",
      "### Stars",
      "Protect them. Don't reprice down to chase volume. They're already pulling weight. Test small price increases on quiet midweek services to find the elasticity ceiling.",
      "### Plowhorses",
      "These are popular but margin-thin. The temptation is to remove them. Don't, you'll alienate regulars. Instead reduce portion cost (smaller protein, cheaper accompaniment, plate redesign) or add a premium upsell modifier.",
      "### Puzzles",
      "High-margin items that aren't selling. The fix is rarely the price. It's the menu position, the description, or the server's nudge. Move them to the top of the section, rewrite the description with sensory detail, brief the floor.",
      "### Dogs",
      "These should leave the menu. The only reason to keep one is sentimental, a signature dish that is part of the venue's identity. Be honest with yourself about whether sentiment is worth the menu real estate.",
      "## When to reprice",
      "Twice a year is a good rhythm. Once in spring as menus shift to lighter fare, once in autumn as supplier costs settle. Mise surfaces a per-item P&L view that makes this exercise an hour, not a day.",
    ],
  },
  "kitchen-display-onboarding": {
    title: "Onboarding the kitchen display: a 30-minute setup, ready for service",
    category: "Tutorial",
    date: "Mar 19, 2026",
    readTime: "6 min read",
    author: { name: "Henrik Lund", role: "Head of Customer Success, Mise" },
    content: [
      "## What you need before you start",
      "A tablet or display per station (Grill, Larder, Pastry, Drinks works for most kitchens), a stable Wi-Fi connection, and 30 minutes. Mise runs in any modern browser; we don't ship custom hardware.",
      "## Step 1: Define your stations",
      "Open Settings → Kitchen Display and add a station for each prep area. Name them by craft, not by person, 'Grill' not 'Joe'. The station name appears on every ticket card and routes the right items to the right pass.",
      "## Step 2: Map menu items to stations",
      "Open the menu builder and tag each item with its primary station. Multi-station items (a sharing platter, a tasting menu) route to multiple stations with the timing offset preserved. Mise handles the choreography.",
      "## Step 3: Set countdown thresholds",
      "Each station has a green/amber/red threshold for ticket age. Default is 0–6 minutes green, 6–12 amber, 12+ red. Adjust per station: pastry runs longer, drinks run shorter.",
      "## Step 4: Test with a dummy order",
      "Send a test order through the floor plan to a phantom table. Watch the ticket flow from New → In Progress → Ready → Served. If the routing isn't right, fix the menu mapping; the display is just a reflection.",
      "## Step 5: Brief the team",
      "Five minutes before service, walk the brigade through the display. Show the colour cues, the bump-to-ready gesture, and the recall flow. The board only works if the team trusts it.",
      "## Common pitfalls",
      "Most onboarding issues come from station naming inconsistencies (capitalisation, spaces) or stale POS sync. Both are five-minute fixes. The hardest part is convincing the team to bump tickets in real time, but once they do, they don't go back to paper.",
    ],
  },
  "multi-venue-rollout": {
    title: "Multi-venue rollouts: what we learned shipping to 30+ groups",
    category: "Industry News",
    date: "Feb 28, 2026",
    readTime: "9 min read",
    author: { name: "Astrid Halvorsen", role: "Director of Operations, Beaumont Hospitality" },
    content: [
      "## The technical part is easy",
      "Central menu sync, role-based access by venue, group-level reporting. These all work out of the box on Mise's Multi-site plan. The infrastructure is solved.",
      "## The hard part is operator buy-in",
      "Every venue manager has built a way of working that survived. They don't want to lose it. Rolling out a group system means asking them to adopt one truth, and giving up some local autonomy in exchange.",
      "## What we did at Beaumont Hospitality",
      "We rolled Mise to 8 venues over 12 weeks. Two-week pilot at the flagship, then concentric rollout, Camden, Soho, then the 5 outer venues in pairs. Each cohort had 1 week of overlap with the previous to absorb 'how does this actually work in service' questions.",
      "## Three things we'd do differently",
      "### 1. Walk the menu first, not the dashboard",
      "Most managers were sceptical until they saw allergen flow from menu builder to kitchen display to ticket. Then they were sold. We should have led with that.",
      "### 2. Group-level reporting comes last, not first",
      "Group reporting is the executive feature, not the operator feature. We pitched it early and lost the room. Pitch the operator features first; the group features sell themselves once usage stabilises.",
      "### 3. Default settings should reflect your style",
      "Mise ships with sensible defaults but they're sensible-everywhere, not sensible-for-your-group. Spend a day with the configuration team setting defaults that match your house style, turn-time targets, deposit policy, allergen tag list. New venues inherit and adjust from there.",
      "## Headline numbers",
      "Group covers up 12% YoY. Labour cost held steady at 28%. No-show rate down from 11% to 7%. Review-score lift averaged 0.3 stars across the group. The Multi-site plan paid for itself in week three.",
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
    // For demo slugs without full content, show a placeholder
    return <BlogPostClient post={{
      title: slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
      category: "Product",
      date: "Jan 2026",
      readTime: "5 min read",
      author: { name: "Content Team", role: "Content" },
      content: [
        "## Coming Soon",
        "This is a sample article for the template demo. Connect your CMS or add MDX files to populate real content.",
        "The layout demonstrates the blog post reading experience, responsive typography, a table of contents sidebar, and proper spacing for long-form content.",
      ],
    }} />;
  }

  return <BlogPostClient post={post} />;
}
