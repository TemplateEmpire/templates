/* DEMO_CONTENT */
/*
 * This file contains placeholder data for the Prompt Builder dashboard page.
 * Before launch, developers MUST replace:
 *   - MODELS array: model names shown in the provider dropdown (currently
 *     follows `SITE_CONFIG.name` so a brand rename cascades)
 *   - EXAMPLE_OUTPUT: sample generated content used only to demonstrate
 *     layout, formatting, and copy actions
 *   - PROMPT_HISTORY: fake recent-prompts list with placeholder titles
 *   - PRESETS: sampling presets (keep labels; the temp/topP values are
 *     illustrative defaults your developers may wish to tune)
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
import { SITE_CONFIG } from "@/lib/site-config";

export const MODELS = [`${SITE_CONFIG.name} Pro`, `${SITE_CONFIG.name} Reason`, `${SITE_CONFIG.name} Fast`, `${SITE_CONFIG.name} Vision`] as const;

export const EXAMPLE_OUTPUT = `**${SITE_CONFIG.name} Analytics - Product Description**

A drop-in analytics layer for SaaS teams that turns raw product events into clear, narrated insights. Built on a streaming pipeline with sub-second query times.

**What it does:**
- Natural-language queries over your event stream
- Automated weekly digests delivered to team chat or email
- Anomaly detection with configurable severity thresholds
- One-click integration with the tools your team already uses

Available on Pro and Enterprise plans. Start a 14-day trial - no credit card required.`;

export const PROMPT_HISTORY = [
  { id: 1, name: "Product description - analytics", time: "2m ago", tokens: 847 },
  { id: 2, name: "Blog intro - AI trends 2025", time: "1h ago", tokens: 1203 },
  { id: 3, name: "Email subject lines - Q4 campaign", time: "3h ago", tokens: 324 },
  { id: 4, name: "Social media - product launch", time: "Yesterday", tokens: 562 },
  { id: 5, name: "Case study - demo customer", time: "2 days ago", tokens: 1891 },
];

export const PRESETS = [
  { label: "Creative", temp: 1.2, topP: 0.95, desc: "Imaginative, varied outputs" },
  { label: "Balanced", temp: 0.7, topP: 0.9, desc: "Good mix of quality & creativity" },
  { label: "Precise", temp: 0.3, topP: 0.8, desc: "Deterministic, focused answers" },
  { label: "Code", temp: 0.2, topP: 0.85, desc: "Optimized for code generation" },
];

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
