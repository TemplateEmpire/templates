/* DEMO_CONTENT
 * FAQ for Rift Gaming/Esports kit. Replace questions and answers with
 * your own before publishing. Discord is named on-brand (the kit's
 * default OAuth provider in the demo); other streaming and sign-in
 * integrations are described generically by category to avoid
 * third-party trademark surface. Wire the real provider list once you
 * have written permission to display the marks.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md.
 */
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";

/* Convert "#RRGGBB" to a 0-1 normalised RGB tuple for AmbientGlow's
 * WebGL uniform \u2014 same helper pattern used in the hero. Keeps the
 * accordion glow indigo, not the default neutral grey. */
function hexToRgbTuple(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
}
const BRAND_ACCENT_RGB = hexToRgbTuple(BRAND.primary.accent);

const FAQ_ITEMS = [
  {
    q: `What games does ${SITE_CONFIG.name} support?`,
    a: "Rift is game-agnostic: bracket trees, scoring, and stats schemas are configurable per tournament, so you can run anything from FPS shooters and MOBAs to fighting games, racing sims, and trading-card formats. Per-game stat templates ship for the most common formats and you can author custom ones.",
  },
  {
    q: "How does live scoring work during a match?",
    a: "Tournament organisers (or appointed referees) can input scores directly from the match page. Brackets update in real time, the public share link reflects the new state without a refresh, and any stream embed continues uninterrupted. Disputed results can be flagged for commissioner review.",
  },
  {
    q: "Does Rift integrate with major streaming platforms?",
    a: "Yes. Drop a stream URL onto a match or organiser channel and Rift embeds the live player with a viewer-count badge and pulsing live indicator. VODs are archived to a searchable grid keyed by tournament and team. We do not re-broadcast or proxy streams; embeds use the platform's official iframe.",
  },
  {
    q: "Can players sign in with Discord?",
    a: "Yes, Discord is the default sign-in, alongside email/password. Linked Discord profiles auto-populate gamertag and avatar, and team owners can invite players directly via Discord username.",
  },
  {
    q: "What's included in the Community (free) tier?",
    a: "Community ships with 1 active tournament, up to 16 players, single-elim brackets, Discord-linked profiles, and a public leaderboard, enough to run scrim nights and local LANs indefinitely. No credit card required.",
  },
  {
    q: "Can I export tournament data and bracket results?",
    a: "Pro League plans include API access, webhooks, and one-click CSV / JSON export of bracket state, match history, and player stats. Organiser plans support CSV export of completed tournaments.",
  },
  {
    q: "How does Rift handle disputes and rule violations?",
    a: "Each match has a dispute button that pings the assigned commissioner with the match snapshot, score history, and any uploaded screenshot evidence. Commissioners can roll back scores, disqualify a team, or escalate, all changes are logged in an immutable audit trail.",
  },
  {
    q: "Do you offer discounts for amateur leagues and student organisations?",
    a: "Yes. Verified student esports clubs and registered amateur leagues (e.g. national federations, scholastic leagues) can apply for our Grassroots Programme for 50% off Organiser pricing. Reach out via the contact form with your league details.",
  },
];

function FaqItem({
  item,
  isOpen,
  onToggle,
}: {
  item: (typeof FAQ_ITEMS)[0];
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className="border-b border-white/8 last:border-0"
    >
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-medium">{item.q}</span>
        <div
            className={`shrink-0 rounded-full border p-1 transition-all duration-200 ${
              isOpen
                ? "border-(--brand-accent)/40 bg-(--brand-accent)/10 shadow-[0_0_12px_var(--brand-glow)] rotate-45"
                : "border-white/15"
            }`}
          >
            <Plus className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
      </button>

      {/* CSS grid accordion — no JS animation library needed */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p className="pb-5 text-muted-foreground text-sm leading-relaxed max-w-2xl">
            {item.a}
          </p>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="page-section relative px-6" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="text-center animate-enter" style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <p className="mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--brand-accent-text)]">
            FAQ
          </p>
          <h2 className="mb-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Common questions
          </h2>
          <p className="text-muted-foreground text-lg">
            Everything organisers, players, and league commissioners ask before signing up.
          </p>
        </div>

        {/* Accordion */}
        <div className="relative">
          {/* Glow behind accordion — indigo, not grey (was using AmbientGlow's
           * default neutral RGB). Same hexToRgbTuple pattern as the hero. */}
          <div className="pointer-events-none absolute -inset-6 -z-10 flex items-center justify-center" aria-hidden="true">
            <div className="hidden dark:block h-full w-full">
              <AmbientGlow color={BRAND_ACCENT_RGB} centre={[0.5, 0.5]} radius={[0.5, 0.4]} intensity={0.18} />
            </div>
            <div className="dark:hidden h-[300px] w-[500px] rounded-full bg-(--brand-accent) opacity-[0.05] blur-[100px]" />
          </div>
          <div className="rounded-2xl border border-white/8 bg-(--bg-surface) px-6 shadow-xl shadow-black/30">
            {FAQ_ITEMS.map((item, i) => (
              <FaqItem
                key={i}
                item={item}
                isOpen={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? null : i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
