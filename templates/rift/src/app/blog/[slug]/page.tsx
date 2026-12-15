/* DEMO_CONTENT
 * All blog post content is sample text for demonstration purposes.
 * Replace with your own articles before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { BlogPostClient } from "./blog-post-client";
import { ALL_SLUGS, type BlogPostDetail } from "@/lib/blog-data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { alternates: { canonical: `/blog/${slug}/` } };
}

const POSTS: Record<string, BlogPostDetail> = {
  "getting-started-guide": {
    title: "Run your first tournament: a complete walkthrough",
    category: "Tutorial",
    date: "Apr 18, 2026",
    readTime: "8 min read",
    author: { name: "Rift Team", role: "Documentation" },
    content: [
      "## Before you start",
      "Decide your format ahead of time: how many teams, single-elim or double-elim, best-of-3 or best-of-5, and which game. Rift supports any combination, but locking it in before you publish saves rework.",
      "## Step 1: Create the tournament",
      "From the dashboard, click 'New tournament' and pick a game from the supported list (or author a custom stat schema). Set the bracket format, max players, and start date. The Community tier caps you at 16 players and 1 active tournament; upgrade to Organiser for 256 players + unlimited concurrent events.",
      "## Step 2: Open registration",
      "Share the public registration link in your Discord, social channels, or pinned channel. Players sign in with Discord (or email) and join your bracket directly. Team owners can invite their roster in bulk via Discord username.",
      "### Seeding",
      "Once registration closes, drag-and-drop teams in the seed editor. Higher seeds get easier first-round matchups. Rift can also auto-seed by ELO if you've run prior events.",
      "## Step 3: Run the bracket",
      "Match-day morning, hit 'Start tournament'. The bracket goes live, players see their first matches, and your stream embed (if configured) shows the upcoming match queue. Score each match as it completes; winners advance automatically.",
      "## Step 4: Stream + cast",
      "Drop your Twitch / YouTube / Kick stream URL into the tournament settings. Casters can pull the bracket overlay assets from the broadcast tab. Viewers on your tournament page see the live stream + bracket + leaderboard in one view.",
      "## Step 5: Finals + champion",
      "When the final completes, the bracket auto-finalises with the champion's badge. Pro League plans get a one-click VOD archive + champion announcement post.",
      "## Next steps",
      "Once you've run a couple of brackets, set up an automated weekly scrim cup template and watch your community grow. Talk to us in the Rift Discord for organiser tips.",
    ],
  },
  "product-update-q1": {
    title: "Q1 release notes: bracket presets, dispute audit log, caster overlays",
    category: "Product Updates",
    date: "Apr 02, 2026",
    readTime: "6 min read",
    author: { name: "Rift Team", role: "Product" },
    content: [
      "## Q1 highlights",
      "This quarter we shipped Swiss-format brackets, dispute audit trails, caster overlay generator, and enough quality-of-life fixes to make Marcus stop sending us Discord screenshots at 2am.",
      "## New: Swiss-format brackets",
      "Open-entry events with 30+ teams were a nightmare on single-elim. Swiss pairs teams by record over a fixed number of rounds, then plays a top-cut bracket. Available on Organiser and Pro League.",
      "## New: Dispute audit log",
      "Every score change, dispute flag, and commissioner override now lives in an immutable audit trail per match. Pro League customers can export the full log as JSON. We built it after a 2025 fighting-game major where commissioner accountability became a public issue.",
      "## New: Caster overlay generator",
      "Generate lower-third graphics, bracket overlays, and player intro cards directly from your tournament data. Drop them into OBS or Streamlabs and your stream looks like a tier-1 broadcast without a graphics team.",
      "## What's coming in Q2",
      "Pick/ban tracking with frequency analytics for MOBAs and hero shooters. Multi-region tournament support (different start times per region). Coach-mode read-only access to player stats. Expect the first beta in May.",
    ],
  },
  "engineering-best-practices": {
    title: "Inside the bracket engine: how Rift handles 1,000-player events",
    category: "Engineering",
    date: "Mar 21, 2026",
    readTime: "10 min read",
    author: { name: "Priya Sharma", role: "Head of Engineering" },
    content: [
      "## The problem",
      "A 1,000-player Swiss-format event generates ~500 simultaneous matches per round, all updating in real time, all visible to a public bracket page that may have 50,000+ viewers. The bracket engine has to stay consistent under that load and zero score gets lost or duplicated.",
      "## Architecture",
      "Bracket state lives in a single source-of-truth Postgres table per tournament with a write-ahead log. Reads fan out via websockets to every connected client. Match score updates are conflict-resolved server-side using a CRDT-inspired merge: last-write-wins on simple fields, append-only for the audit log.",
      "## Score input race conditions",
      "Two organisers updating the same match within 200ms used to drop one update on the floor. Fix: per-match optimistic concurrency token. The second writer gets a 409 with the current state and re-renders before retrying. Visible to the user as a 'match was updated, refreshing' toast.",
      "## Spectator scale",
      "Public bracket pages serve a static-export HTML shell with websocket hydration. Up to 100K concurrent viewers per bracket page; viewers don't pay any DB cost; the websocket fan-out reads from a hot in-memory snapshot updated on every match commit.",
      "## What we don't do",
      "We don't proxy stream video; embeds use the platform's own iframe (Twitch / YouTube / Kick). We don't store recorded match VODs ourselves. The bracket engine sticks to brackets.",
      "## The result",
      "99.99% uptime across the 2025-2026 major-tournament season, including a 1,200-team Swiss-format winter open with 80K+ peak viewers. Median bracket-page-to-paint: 280ms.",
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
      date: "Jan 2025",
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
