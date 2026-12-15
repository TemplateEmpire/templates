/* DEMO_CONTENT */
/*
 * Demo pricing plan data. Model-tier names follow `SITE_CONFIG.name`,
 * quotas, support levels, and compliance rows are illustrative product
 * copy only. Replace with your real pricing and contractual commitments
 * before publishing. Renaming `SITE_CONFIG.name` cascades to every
 * model label here automatically.
 */
import { SITE_CONFIG } from "@/lib/site-config";
import { SUPPORTED_LANGUAGES } from "@/lib/supported-languages";

const LANG_COUNT = SUPPORTED_LANGUAGES.length;

export type Billing = "monthly" | "annual";

export const PLANS = [
  {
    name: "Starter",
    monthlyPrice: 0,
    annualPrice: 0,
    annualTotalPrice: 0,
    description: "Free forever for solo creators. Every new account starts with a 14-day Pro trial. Downgrade to Starter anytime.",
    cta: "Get started free",
    ctaVariant: "glass" as const,
    recommended: false,
    features: [
      "10 AI requests per day",
      `${SITE_CONFIG.name} Fast model`,
      "5 built-in templates",
      "Email support",
      "1 workspace",
    ],
    notIncluded: ["Priority model access", "API access", "Team collaboration"],
  },
  {
    name: "Pro",
    monthlyPrice: 29,
    annualPrice: 24,
    annualTotalPrice: 288,
    description: "For professionals and growing teams who ship fast.",
    cta: "Start free trial",
    ctaVariant: "default" as const,
    recommended: true,
    features: [
      "Unlimited AI requests",
      `${SITE_CONFIG.name} Pro + Reason models`,
      "Full template library",
      "Priority email + chat support",
      "5 workspaces",
      "API access (10k calls/mo)",
      "Team collaboration",
      "Custom brand voice",
    ],
    notIncluded: [],
  },
  {
    name: "Enterprise",
    monthlyPrice: null,
    annualPrice: null,
    annualTotalPrice: null,
    description: "Custom rollout, security review, and success planning for larger organisations.",
    cta: "Talk to sales",
    ctaVariant: "outline" as const,
    recommended: false,
    features: [
      "Everything in Pro",
      `Custom ${SITE_CONFIG.name} fine-tunes`,
      "Unlimited API requests",
      "SSO / SAML",
      "Unlimited workspaces",
      "Dedicated success contact",
      "99.9% uptime SLA",
      "Custom contract & billing",
    ],
    notIncluded: [],
  },
] as const;

export const COMPARISON_FEATURES = [
  { category: "Content Generation", features: [
    { name: "AI requests", starter: "10/day", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Model quality", starter: `${SITE_CONFIG.name} Fast`, pro: `${SITE_CONFIG.name} Pro + Reason`, enterprise: `Custom ${SITE_CONFIG.name} fine-tunes` },
    { name: "Templates", starter: "5 templates", pro: "Full library", enterprise: "Custom templates" },
    { name: "Output languages", starter: String(LANG_COUNT), pro: String(LANG_COUNT), enterprise: `${LANG_COUNT} + custom on request` },
    { name: "Content history", starter: "7 days", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Brand voice profiles", starter: false, pro: true, enterprise: true },
  ]},
  { category: "Collaboration", features: [
    { name: "Workspaces", starter: "1", pro: "5", enterprise: "Unlimited" },
    { name: "Team members", starter: "1", pro: "10", enterprise: "Unlimited" },
    { name: "Shared brand-voice profile", starter: false, pro: true, enterprise: true },
    { name: "Voice-match scoring per draft", starter: false, pro: true, enterprise: true },
    { name: "Role-based access", starter: false, pro: false, enterprise: true },
  ]},
  { category: "Developer & API", features: [
    { name: "REST API access", starter: false, pro: "10k/mo", enterprise: "Unlimited" },
    { name: "GraphQL API", starter: false, pro: false, enterprise: true },
    { name: "Webhook integrations", starter: false, pro: true, enterprise: true },
    { name: "Custom model option", starter: false, pro: false, enterprise: `${SITE_CONFIG.name} fine-tune` },
  ]},
  { category: "Support & Security", features: [
    { name: "Support level", starter: "Email", pro: "Priority chat + email", enterprise: "Dedicated CSM" },
    { name: "SSO / SAML", starter: false, pro: false, enterprise: true },
    { name: "Uptime target", starter: false, pro: "99.5%", enterprise: "99.9% SLA" },
    { name: "Compliance reporting", starter: false, pro: "Audit-ready logs", enterprise: "Audit-ready logs + evidence packs" },
  ]},
];
