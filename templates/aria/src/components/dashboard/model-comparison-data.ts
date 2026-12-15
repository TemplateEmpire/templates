/* DEMO_CONTENT */
/*
 * Placeholder data for the Model Comparison dashboard page.
 *
 * Model names follow the kit's demo product brand (`SITE_CONFIG.name` Fast /
 * Pro / Reason / Vision) to avoid third-party trademark issues. All metrics
 * are illustrative; replace every figure with measured benchmarks from your
 * own stack before publishing.
 *
 * Falsely benchmarking real third-party AI products against each other is a
 * legal and reputational risk. Keep the demo-brand-prefixed defaults until
 * you have approved data from named providers.
 *
 * Renaming `SITE_CONFIG.name` cascades to every label here automatically:
 * no manual edits to model labels needed during a rebrand.
 */

import { SITE_CONFIG } from "@/lib/site-config";

export const MODELS = [
  { id: "aria-pro", name: `${SITE_CONFIG.name} Pro`, provider: SITE_CONFIG.name, color: "var(--model-emerald)", colorSoft: "color-mix(in oklch, var(--model-emerald) 16%, transparent)" },
  { id: "aria-reason", name: `${SITE_CONFIG.name} Reason`, provider: SITE_CONFIG.name, color: "var(--model-violet)", colorSoft: "color-mix(in oklch, var(--model-violet) 16%, transparent)" },
  { id: "aria-fast", name: `${SITE_CONFIG.name} Fast`, provider: SITE_CONFIG.name, color: "var(--model-blue)", colorSoft: "color-mix(in oklch, var(--model-blue) 16%, transparent)" },
  { id: "aria-vision", name: `${SITE_CONFIG.name} Vision`, provider: SITE_CONFIG.name, color: "var(--model-amber)", colorSoft: "color-mix(in oklch, var(--model-amber) 16%, transparent)" },
];

export interface ModelOutput {
  text: string;
  tokens: number;
  latency: string;
  cost: string;
  quality: number;
  coherence: number;
  creativity: number;
  accuracy: number;
}

export const EXAMPLE_OUTPUTS: Record<string, ModelOutput> = {
  "aria-pro": {
    text: `# Q4 Product Launch - Draft Announcement

We're shipping three things this quarter that change how teams work with ${SITE_CONFIG.name}:

1. **Voice Profiles 2.0** - train on five documents, get consistent brand-voice output across the entire workspace.
2. **Streaming API** - sub-200ms first-token latency on every tier.
3. **Audit Logs** - full request history on Pro and Enterprise.

Available now. Read the changelog for the full list.`,
    tokens: 142,
    latency: "1.2s",
    cost: "$0.018",
    quality: 92,
    coherence: 94,
    creativity: 78,
    accuracy: 91,
  },
  "aria-reason": {
    text: `Analysing the Q4 launch announcement against our brand voice profile and three reference documents...

The draft scores well on tone (semi-formal, confident) but underweights the customer-impact framing we used in our Q3 announcement. Suggested rewrite emphasises the "before / after" workflow shift rather than the feature list, which mirrors our highest-engagement past launch posts.

Three rewrite options attached.`,
    tokens: 198,
    latency: "3.4s",
    cost: "$0.041",
    quality: 95,
    coherence: 96,
    creativity: 84,
    accuracy: 94,
  },
  "aria-fast": {
    text: `Q4 launch - three updates: Voice Profiles 2.0, Streaming API, Audit Logs. Live now. Changelog has full details.`,
    tokens: 28,
    latency: "0.4s",
    cost: "$0.002",
    quality: 78,
    coherence: 88,
    creativity: 62,
    accuracy: 84,
  },
  "aria-vision": {
    text: `[Image analysis] The screenshot shows a dashboard with three KPI cards (revenue, active users, retention) and a line chart trending upward. Suggested caption: "Q4 2025 - strongest quarter on record. Every metric up YoY." Alt text generated: "Quarterly metrics dashboard showing upward trends across revenue, user count, and retention rate."`,
    tokens: 89,
    latency: "1.8s",
    cost: "$0.024",
    quality: 88,
    coherence: 90,
    creativity: 72,
    accuracy: 89,
  },
};

export function calculateWinner(a: number, b: number, lower: boolean): "A" | "B" | "Tie" {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return "Tie";
  if (a === b) return "Tie";
  if (lower) return a < b ? "A" : "B";
  return a > b ? "A" : "B";
}

export function wordCount(text: string): number {
  return text.split(/\s+/).length;
}
