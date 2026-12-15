/* DEMO_CONTENT
 * All blog post content is sample text for demonstration purposes.
 * Replace with your own articles before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { BlogPostClient } from "./blog-post-client";
import { ALL_SLUGS, POSTS as POST_META, type BlogPostDetail } from "@/lib/blog-data";
import { SITE_CONFIG } from "@/lib/site-config";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const meta = POST_META.find((p) => p.slug === slug);
  return {
    title: meta?.title ?? slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
    description: meta?.excerpt,
    alternates: { canonical: `/blog/${slug}/` },
  };
}

const POSTS: Record<string, BlogPostDetail> = {
  "dynamic-pricing-playbook": {
    title: "The dynamic pricing playbook for short-stay hosts",
    category: "Revenue Strategy",
    date: "Apr 28, 2026",
    readTime: "9 min read",
    author: { name: "Mira Sato", role: "Head of Revenue Strategy" },
    content: [
      "## Why fixed rates leak revenue",
      "A static nightly rate is a bet that demand on a Tuesday in March looks the same as demand on a Saturday in August. It almost never does. The hosts we see consistently topping their market run rates that move on four signals, and operationalise the move across every channel without manual intervention.",
      "## Signal 1: Demand windows",
      "Each property has a demand profile shaped by airport schedules, school holidays, and event calendars. Pricing rules should multiply your base rate by a window factor (typically 1.0–1.6) keyed to the local school-holiday calendar and the top three demand drivers within 30 km.",
      "## Signal 2: Lead time",
      "Bookings made 90+ days out behave differently from same-week bookings. Long-lead guests are price-insensitive but plan-cautious; short-lead guests are price-sensitive but flexible on details. A simple lead-time discount curve (flat to T-21, gentle taper, last-minute push under T-7) recovers most empty nights without eroding the high-value bookings already on the books.",
      "## Signal 3: Length-of-stay multipliers",
      "Three-night minimums on a Friday turn over differently from a one-week summer let. Length-of-stay rules let you keep the average daily rate up while accepting strategically-priced longer bookings that reduce turnover cost.",
      "## Signal 4: Channel mix",
      "Airbnb, Booking.com, VRBO, and your direct site each carry different commissions and guest profiles. A 12% commission on Booking.com isn't 12% on Airbnb, and direct bookings carry zero commission but require demand-generation work upstream. The right rate per channel is rarely the same number.",
      "## Operationalising it",
      "The hard part isn't deciding the rules. It's pushing them to every channel without rate-parity violations or sync gaps. A channel manager that supports per-channel offsets, rate parity warnings, and two-way calendar sync is the difference between a rule on a whiteboard and a rule in production.",
      "## What 'good' looks like",
      "After 90 days of running these rules, expect 8–18% revenue uplift on the same physical inventory, with most of it coming from the long tail of mid-week and shoulder-season nights you used to leave empty.",
    ],
  },
  "channel-sync-survival-guide": {
    title: "Channel sync survival guide: avoiding double bookings at scale",
    category: "Channel Manager",
    date: "Apr 14, 2026",
    readTime: "7 min read",
    author: { name: "Daniel Okafor", role: "Operations Lead" },
    content: [
      "## The 30-second window",
      "When a guest books on Airbnb, the rest of your channels need to know within seconds, not minutes. The longer the gap, the higher the chance another guest books the same dates somewhere else. Double bookings cost you money, reviews, and platform standing, and they almost always show up at portfolio-scale rather than at single-property scale.",
      "## How real channel sync works",
      "A proper channel manager pushes calendar updates in three directions: outbound (your central calendar to each channel), inbound (each channel back to centre), and reconciliation (resolving conflicts when two channels write at once). Most cheaper tools only do outbound and inbound. They skip reconciliation, and that's where the double bookings hide.",
      "## Rate parity in practice",
      "If you publish $180/night on Airbnb and $165/night on Booking.com, your Booking.com listing can be downranked or delisted under their parity clauses. Most hosts don't intentionally break parity. They break it by forgetting to push a rate change everywhere when they edit one channel manually. A parity-warning indicator on your dashboard catches this within minutes instead of weeks.",
      "## Direct bookings and the parity exception",
      "Your direct site is the one channel where you can, and should, publish a slightly better rate. Most parity clauses explicitly carve out direct bookings, and a 3–5% advantage compounds into a meaningful share of your monthly volume.",
      "## When sync fails",
      "Even good sync fails sometimes. The recovery flow matters: a clear amber/red indicator per channel, a one-click force-resync button, and an audit log of the last 50 sync events. Without these, a partial outage becomes a multi-day mystery.",
    ],
  },
  "guest-messaging-templates": {
    title: "Guest messaging templates that read like a concierge, not a script",
    category: "Guest Experience",
    date: "Mar 30, 2026",
    readTime: "6 min read",
    author: { name: "Aiyana Brooks", role: "Guest Experience" },
    content: [
      "## The four messages that move review scores",
      "Across our portfolio of properties using template messaging, four touchpoints have an outsized effect on guest review scores: the booking confirmation, the pre-arrival logistics message (T-3 days), the in-stay check-in (24 hours after arrival), and the post-checkout thank-you. The other five messages we recommend are quality-of-life improvements; these four are the levers.",
      "## Make every template variable-driven",
      "Templates that read 'Hi {firstName}, welcome to {propertyName}' are the floor, not the ceiling. The good templates layer in {checkInTime}, {wifiNetwork}, {wifiPassword}, {parkingNote}, and the local-context fields, {nearestCafe}, {trashDay}, {beachAccess}. The more of these resolve automatically, the less manual editing your team does, and the more consistent the guest experience becomes.",
      "## Channel-aware tone",
      "Airbnb guests expect first names and warmth. Booking.com guests expect formality and operational clarity. The same underlying message can, and should, render slightly differently per channel without anyone on your team manually rewriting it.",
      "## The post-checkout message that drives reviews",
      "Send 4 hours after checkout, not at checkout time. Reference one specific thing from their stay, the breakfast spot they asked about, the hike they took on day three. The reference signals you remembered them as a person, not a transaction, and the lift in 5-star review rate is consistently 8–12 percentage points.",
    ],
  },
  "short-stay-regulation-roundup-q1": {
    title: "Short-stay regulation roundup: what changed in Q1 2026",
    category: "Industry News",
    date: "Mar 18, 2026",
    readTime: "8 min read",
    author: { name: "Esme Carrington", role: "Policy Research" },
    content: [
      "## Lisbon: registration cap reset",
      "Lisbon's Câmara Municipal lifted the borough-level cap freeze in three central freguesias, but introduced a new annual registration renewal with a 90-day enforcement window. Hosts operating in Alfama, Bairro Alto, and Misericórdia should expect compliance audits in Q2.",
      "## Barcelona: license transfer rules",
      "License transfers between owners are now restricted to first-degree family members, ending the secondary market for grandfathered licenses that had emerged in 2024–2025. Existing licenses remain valid; new entrants are effectively locked out of the central districts.",
      "## New York City: enforcement Q4 update",
      "The NYC short-term rental enforcement office published Q4 2025 takedown numbers in February: 14,000 listings removed, with a focus on whole-unit rentals under 30 nights. The on-site host requirement remains the operational bottleneck.",
      "## Amsterdam: 30-night cap holds",
      "The 30-night annual rental cap held in court after a multi-host challenge. Hosts exceeding the cap face fines starting at €18,500 per breach, calculated per-night-overage in 2026 enforcement.",
      "## Operational implication",
      "If you operate in any of the above cities, register-of-record metadata on each property should be machine-readable, exportable, and reviewed monthly. Manual spreadsheets miss expirations.",
    ],
  },
  "revenue-uplift-case-study": {
    title: "How one host added 22% revenue without raising base rates",
    category: "Revenue Strategy",
    date: "Mar 4, 2026",
    readTime: "11 min read",
    author: { name: "Mira Sato", role: "Head of Revenue Strategy" },
    content: [
      "## The setup",
      "A 14-property portfolio across Cascais and Sintra, Portugal. Mix of one-bedroom apartments and three- to four-bedroom villas. Pre-engagement: 71% annual occupancy, ADR €145, RevPAR €103. Six-month engagement window, no capex, no rate increases on existing channels.",
      "## Move 1: Channel mix shift",
      "Pre-engagement, 64% of bookings came from Booking.com (15% commission). Post-shift: 41% Booking.com, 32% Airbnb, 18% direct, 9% VRBO. The direct-channel growth alone added €2,800/month at zero commission cost.",
      "## Move 2: Lead-time pricing curves",
      "We replaced the flat rate with a curve that held base rate at 90+ days, dropped 8% at 60–90 days, held at 21–60 days, then ran a +12% last-minute premium under T-7. Net effect: same average rate, but fewer empty nights and slightly higher peak-night rates.",
      "## Move 3: Length-of-stay rules",
      "Three-night minimums Friday/Saturday, two-night minimums elsewhere. Weekly bookings priced at 6×nightly (one-night discount). Monthly bookings priced at 25×nightly. The monthly bookings, typically zero before, became 8% of nights and almost entirely shoulder-season inventory.",
      "## Move 4: Channel-aware tone",
      "Same templates, channel-tuned voice. Airbnb messages got first names and warmth; Booking.com got operational clarity. Average review score lifted from 4.71 to 4.86 across 412 reviews in the period.",
      "## The compounding",
      "No single move added more than 7% in isolation. Together, layered, the moves compounded: 22% revenue uplift on the same 14 properties, same physical inventory, same six staff. The compounding is the lesson. None of the moves alone was the silver bullet.",
      "## What didn't work",
      "We tried a referral program. Net negative: the cost of the incentive outweighed the channel-mix gain. We pulled it after 60 days. Not every move pays back; the ones that do, do so quickly.",
    ],
  },
  "housekeeping-at-multi-property-scale": {
    title: "Housekeeping at multi-property scale: from chaos to choreography",
    category: "Hosting Tips",
    date: "Feb 20, 2026",
    readTime: "8 min read",
    author: { name: "Daniel Okafor", role: "Operations Lead" },
    content: [
      "## The bottleneck nobody warns you about",
      "Three properties: housekeeping is a personal relationship. Twenty-five properties: housekeeping is a logistics problem. The transition tends to break things at exactly the moment your portfolio is supposed to be paying off, peak season, peak occupancy, peak turnover load. Two cleaning crews are missing each other by an hour, the third property of the day has a 2pm checkout but the next guest arrives at 3pm, and the 'just text me' communication pattern collapses.",
      "## The tile-board pattern",
      "A single screen showing every unit's status (Clean, Dirty, In Progress, Do Not Disturb) colour-coded and updated by the cleaner on their phone. Sounds obvious. Most multi-property hosts don't have one and are running the operation off a group chat. The tile board is the choreography that lets the dance happen.",
      "## Turnover windows",
      "Standard short-stay turnover is checkout-by-11, check-in-from-3. That four-hour window is your only flexibility, and it gets thin fast when a clean takes 90 minutes and the cleaner has three units that day. Sequencing matters: the cleaners who walk into the right unit at the right time get done; the ones reshuffling on the fly slip a clean somewhere.",
      "## Edge-case escalations",
      "Damage. Lost items. A unit that needs maintenance before re-rent. Every multi-property operation needs a clear escalation path: who decides whether to delay the next booking, who authorises an emergency repair, who messages the incoming guest. The moment a clean fails silently is the moment a five-star property becomes a refund.",
      "## The reassignment lever",
      "Bulk reassignment (pick three units, change the assignee, push to phones) is the single highest-leverage feature in a multi-property housekeeping tool. A cleaner calling out at 8am with three turnovers on the schedule is a fixable problem if you can reassign in 30 seconds, and a catastrophe if it takes 30 minutes.",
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
    // Defensive: every slug in ALL_SLUGS has a matching POSTS entry above,
    // so this branch should never render in a healthy build.
    return (
      <BlogPostClient
        post={{
          title: slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
          category: "Hosting Tips",
          date: "Jan 2026",
          readTime: "5 min read",
          author: { name: `${SITE_CONFIG.name} Team`, role: "Content" },
          content: [
            "## Article unavailable",
            "This article is referenced in the blog index but its body has not been authored yet. Add the slug entry to `src/app/blog/[slug]/page.tsx` to populate it.",
          ],
        }}
      />
    );
  }

  return <BlogPostClient post={post} />;
}
