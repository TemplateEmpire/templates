/* DEMO_CONTENT */
/*
 * API showcase constants contain illustrative capability claims, SDK labels,
 * streaming support copy, voice tones, and output formats. Replace with your
 * real API surface and supported SDKs before publishing.
 */

import { SITE_CONFIG } from "@/lib/site-config";

export const SITE_HOST = new URL(SITE_CONFIG.url).hostname;

export const API_FEATURES = {
  developer: [
    { label: "SDKs for TypeScript, Python, Go" },
    { label: "Streaming responses via SSE" },
    { label: "99.9% uptime target" },
  ],
  control: [
    { label: "Custom voice & tone controls" },
    { label: "Output length & format options" },
    { label: "Webhooks for async workflows" },
  ],
} as const;

export const VOICE_TONES = ["Professional", "Casual", "Technical", "Friendly"] as const;
export const OUTPUT_FORMATS = ["Markdown", "HTML", "Plain Text", "JSON"] as const;
