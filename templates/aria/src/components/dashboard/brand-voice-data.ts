/* DEMO_CONTENT */
/*
 * Demo seed data for the Brand Voice management screen: synthetic voice
 * profiles, training-document counts, voice-match scores, tone metadata,
 * and sample outputs. Replace with your real brand-voice source before
 * publishing. See DEMO_CONTENT.md for the full replacement checklist.
 *
 * Voice profile names use the kit's "Demo" placeholder pattern so a developer
 * who skims DEMO_CONTENT.md will spot every replacement target.
 */

export type VoiceStatus = "active" | "training" | "draft";

export interface ToneAxis {
  /** Stable key for the slider input id. */
  id: string;
  /** Display label rendered alongside the slider. */
  label: string;
  /** 0-100, current value. */
  value: number;
  /** Pair labels rendered at each end of the track. */
  ends: readonly [string, string];
}

export interface TrainingDoc {
  id: number;
  name: string;
  sizeKB: number;
  addedAt: string;
}

export interface VoiceProfile {
  id: string;
  name: string;
  description: string;
  status: VoiceStatus;
  /** 0-100, average voice-match score across recent drafts. */
  matchScore: number;
  /** Number of documents the profile is trained on. */
  trainingDocCount: number;
  lastTrainedAt: string;
  /** Tone/style sliders shown in the detail view. */
  tone: ToneAxis[];
  /** Sample training documents. The first 3 are shown in the detail view. */
  trainingDocs: TrainingDoc[];
  /** Sample output rendered in the voice-match preview. */
  sampleOutput: string;
}

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: "demo-marketing",
    name: "Demo Marketing Voice",
    description: "Confident, energetic, benefit-led. Built for launch posts, landing copy, and growth emails.",
    status: "active",
    matchScore: 94,
    trainingDocCount: 18,
    lastTrainedAt: "2 days ago",
    tone: [
      { id: "marketing-formality",   label: "Formality",   value: 30, ends: ["Casual", "Formal"] },
      { id: "marketing-warmth",      label: "Warmth",      value: 75, ends: ["Reserved", "Warm"] },
      { id: "marketing-technicality",label: "Technicality",value: 25, ends: ["Plain", "Technical"] },
      { id: "marketing-brevity",     label: "Brevity",     value: 60, ends: ["Detailed", "Concise"] },
    ],
    trainingDocs: [
      { id: 1, name: "demo-launch-post-q1.md",          sizeKB: 12, addedAt: "Mar 2025" },
      { id: 2, name: "demo-product-page-v3.docx",       sizeKB: 38, addedAt: "Feb 2025" },
      { id: 3, name: "demo-growth-email-series.html",   sizeKB: 22, addedAt: "Feb 2025" },
    ],
    sampleOutput:
      "Ship every release note with the confidence that the words sound exactly like your team. Demo Marketing Voice keeps every product surface on-brand, from the first headline to the smallest CTA.",
  },
  {
    id: "demo-technical",
    name: "Demo Technical Docs Voice",
    description: "Precise, neutral, instructional. Built for API references, runbooks, and changelog entries.",
    status: "active",
    matchScore: 91,
    trainingDocCount: 24,
    lastTrainedAt: "5 days ago",
    tone: [
      { id: "technical-formality",   label: "Formality",   value: 65, ends: ["Casual", "Formal"] },
      { id: "technical-warmth",      label: "Warmth",      value: 40, ends: ["Reserved", "Warm"] },
      { id: "technical-technicality",label: "Technicality",value: 80, ends: ["Plain", "Technical"] },
      { id: "technical-brevity",     label: "Brevity",     value: 70, ends: ["Detailed", "Concise"] },
    ],
    trainingDocs: [
      { id: 1, name: "demo-api-reference-v2.md",        sizeKB: 64, addedAt: "Apr 2025" },
      { id: 2, name: "demo-runbook-incident-response.md", sizeKB: 28, addedAt: "Mar 2025" },
      { id: 3, name: "demo-changelog-2024-q4.md",       sizeKB: 14, addedAt: "Jan 2025" },
    ],
    sampleOutput:
      "Returns a 200 status with the document body on success, or a 4xx error referencing the failing field. Demo Technical Docs Voice keeps every endpoint description structurally identical so consumers learn the shape once.",
  },
  {
    id: "demo-support",
    name: "Demo Customer Support Voice",
    description: "Empathetic, clear, action-oriented. Built for support replies, status updates, and incident comms.",
    status: "draft",
    matchScore: 0,
    trainingDocCount: 0,
    lastTrainedAt: "never",
    tone: [
      { id: "support-formality",   label: "Formality",   value: 45, ends: ["Casual", "Formal"] },
      { id: "support-warmth",      label: "Warmth",      value: 85, ends: ["Reserved", "Warm"] },
      { id: "support-technicality",label: "Technicality",value: 35, ends: ["Plain", "Technical"] },
      { id: "support-brevity",     label: "Brevity",     value: 55, ends: ["Detailed", "Concise"] },
    ],
    trainingDocs: [],
    sampleOutput:
      "Add 3-5 training documents (past replies, macros, internal playbooks) and click Train profile to generate a voice-match preview.",
  },
];

export const STATUS_META: Record<VoiceStatus, { label: string; dotClass: string; textClass: string }> = {
  active:   { label: "Active",   dotClass: "bg-severity-success",     textClass: "text-severity-success" },
  training: { label: "Training", dotClass: "bg-(--brand-accent)",     textClass: "text-(--brand-accent-text)" },
  draft:    { label: "Draft",    dotClass: "bg-(--text-tertiary)/50", textClass: "text-(--text-tertiary)" },
};

/** Visual band the voice-match score falls into. */
export function getMatchBand(score: number): "high" | "mid" | "low" | "none" {
  if (score <= 0) return "none";
  if (score >= 85) return "high";
  if (score >= 70) return "mid";
  return "low";
}

export const MATCH_BAND_CLASS: Record<ReturnType<typeof getMatchBand>, string> = {
  high: "text-severity-success",
  mid:  "text-(--brand-accent-text)",
  low:  "text-severity-warning",
  none: "text-(--text-tertiary)",
};
