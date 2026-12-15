/* DEMO_CONTENT */
/**
 * Canonical list of supported output languages for the kit's marketing claim
 * "Twelve languages, one voice" (features.tsx / statement.tsx /
 * about/page.tsx / testimonials.tsx / pricing-data.ts).
 *
 * Single source of truth: change here and every surface that derives its
 * label from `.length` stays in sync. Developers customising the supported
 * language list should also update the related marketing copy.
 */

export const SUPPORTED_LANGUAGES = [
  "English (en)",
  "Spanish (es)",
  "French (fr)",
  "German (de)",
  "Italian (it)",
  "Portuguese (pt)",
  "Dutch (nl)",
  "Polish (pl)",
  "Swedish (sv)",
  "Japanese (ja)",
  "Korean (ko)",
  "Simplified Chinese (zh-CN)",
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
