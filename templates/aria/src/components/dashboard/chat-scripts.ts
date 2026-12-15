/* DEMO_CONTENT */
/*
 * Scripted streaming responses used by the dashboard chat demo.
 * When a user types a trigger phrase (keys below, case-insensitive), the
 * matching string streams back character-by-character to simulate an AI reply.
 *
 * CUSTOMISE: replace with your real AI API call in `src/app/dashboard/page.tsx`.
 */

import { SITE_CONFIG } from "@/lib/site-config";

export const SCRIPTED_REPLIES: Record<string, string> = {
  "write me a product launch email": `Subject: Introducing ${SITE_CONFIG.name} 2.0\n\nHi {{first_name}},\n\nToday we're releasing Voice Profiles 2.0, a faster streaming editor, and audit logs for growing teams.\n\nWhat is new:\n\n- **Voice Profiles 2.0** - Train a shared writing style from your best docs and guidelines.\n- **Team Workspaces** - Review suggestions, hand off drafts, and keep release copy moving.\n- **API Access** - Bring the same drafting workflow into your own product surfaces.\n\nOpen your workspace to try the new editor today.\n\nBest,\nThe ${SITE_CONFIG.name} Team`,
  "help me write a landing page headline": `Here are 5 headline directions for your landing page:\n\n1. **Write like your best team member is in every doc.**\n   Good for brand-voice positioning.\n\n2. **Turn scattered notes into launch-ready copy.**\n   Good for content-production workflows.\n\n3. **Draft faster without sounding generic.**\n   Good for direct-response hero sections.\n\n4. **Your AI writing layer for every product surface.**\n   Good for technical developers.\n\n5. **Ship sharper copy from the tools you already use.**\n   Good for integration-led positioning.\n\nEach option is illustrative; replace the final claim with measured product proof before publishing.`,
};

export const FALLBACK_REPLY =
  `Thanks for your message. In production this chat connects to your selected ${SITE_CONFIG.name} model and streams the response in real time. The interface supports markdown formatting, code blocks, attachments, and sourced context.`;
