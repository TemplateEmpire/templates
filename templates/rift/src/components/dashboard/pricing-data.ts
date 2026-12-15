/* DEMO_CONTENT
 * Pricing tiers and comparison rows for Rift Gaming/Esports kit.
 * Three tiers: Community (free, capped), Organiser
 * ($49/mo), Pro League ($199/mo). Annual prices are 10× monthly
 * (16.7% discount = 2 months free), a common SaaS pricing pattern.
 * Replace plan names, prices, caps, and features with real values
 * before shipping.
 */
export type Billing = "monthly" | "annual";

export const PLANS = [
  {
    name: "Community",
    monthlyPrice: 0,
    annualPrice: 0,
    description: "For local LANs, scrim leagues, and indie organisers running a handful of events.",
    cta: "Start free",
    ctaVariant: "glass" as const,
    recommended: false,
    features: [
      "Up to 16 players per tournament",
      "1 active tournament at a time",
      "Single-elimination brackets",
      "Discord-linked profiles",
      "Public leaderboard",
      "Community support",
    ],
  },
  {
    name: "Organiser",
    monthlyPrice: 49,
    annualPrice: 41,
    description: "For event organisers running repeat tournaments with sponsors, branding, and live streams.",
    cta: "Start 14-day trial",
    ctaVariant: "default" as const,
    recommended: true,
    features: [
      "Up to 256 players per tournament",
      "Unlimited active tournaments",
      "Single & double-elim, round-robin, Swiss",
      "Custom logo + colour theming",
      "Stream embed + viewer counts",
      "Match analytics dashboard",
      "Email + chat support",
      "Bracket share links + caster overlays",
    ],
  },
  {
    name: "Pro League",
    monthlyPrice: 199,
    annualPrice: 165,
    description: "For pro leagues, esports orgs, and circuits running international championships.",
    cta: "Talk to sales",
    ctaVariant: "outline" as const,
    recommended: false,
    features: [
      "Unlimited players + tournaments",
      "All bracket formats + custom seeding",
      "White-label streaming + caster overlays",
      "API access + webhooks",
      "SSO + role-based permissions",
      "Priority support + dedicated CSM",
      "99.9% uptime SLA",
      "Custom contracts + billing",
    ],
  },
] as const;

export const COMPARISON_FEATURES = [
  {
    category: "Tournaments & Brackets",
    features: [
      { name: "Active tournaments", starter: "1", pro: "Unlimited", enterprise: "Unlimited" },
      { name: "Players per tournament", starter: "16", pro: "256", enterprise: "Unlimited" },
      { name: "Bracket formats", starter: "Single-elim", pro: "Single + double + round-robin + Swiss", enterprise: "All formats + custom seeding" },
      { name: "Seed editor (drag-and-drop)", starter: false, pro: true, enterprise: true },
      { name: "Bracket share links", starter: true, pro: true, enterprise: true },
      { name: "Public match feed", starter: true, pro: true, enterprise: true },
    ],
  },
  {
    category: "Teams & Players",
    features: [
      { name: "Team rosters", starter: true, pro: true, enterprise: true },
      { name: "Substitutes + role assignments", starter: false, pro: true, enterprise: true },
      { name: "ELO + head-to-head tracking", starter: "Basic", pro: "Per-game schemas", enterprise: "Custom + API" },
      { name: "Tier badges (Bronze → Pro)", starter: true, pro: true, enterprise: true },
      { name: "Discord-linked profiles", starter: true, pro: true, enterprise: true },
      { name: "Player stat history export", starter: false, pro: "CSV", enterprise: "CSV + JSON + API" },
    ],
  },
  {
    category: "Streaming & Broadcast",
    features: [
      { name: "Stream embed (Twitch / YouTube / Kick)", starter: false, pro: true, enterprise: true },
      { name: "Viewer-count badges + live indicators", starter: false, pro: true, enterprise: true },
      { name: "VOD archive grid", starter: false, pro: true, enterprise: true },
      { name: "Caster overlay assets (lower-thirds, brackets)", starter: false, pro: "Standard", enterprise: "White-label custom" },
      { name: "Multi-stream director view", starter: false, pro: false, enterprise: true },
    ],
  },
  {
    category: "Analytics & Reporting",
    features: [
      { name: "Win-rate trends + tier movement", starter: "Basic", pro: "Full", enterprise: "Full + custom dashboards" },
      { name: "Pick/ban + character frequency", starter: false, pro: true, enterprise: true },
      { name: "Team performance radar overlay", starter: false, pro: true, enterprise: true },
      { name: "Custom analytics queries", starter: false, pro: false, enterprise: true },
    ],
  },
  {
    category: "Branding & Theming",
    features: [
      { name: "Custom logo upload", starter: false, pro: true, enterprise: true },
      { name: "Brand colour theming", starter: false, pro: true, enterprise: true },
      { name: "Custom subdomain", starter: false, pro: false, enterprise: true },
      { name: "White-label (remove Rift branding)", starter: false, pro: false, enterprise: true },
    ],
  },
  {
    category: "Integrations & API",
    features: [
      { name: "REST API access", starter: false, pro: "Read-only", enterprise: "Full read/write" },
      { name: "Webhook subscriptions", starter: false, pro: true, enterprise: true },
      { name: "OAuth2 client credentials", starter: false, pro: false, enterprise: true },
      { name: "Custom integrations (custom build)", starter: false, pro: false, enterprise: true },
    ],
  },
  {
    category: "Support & Security",
    features: [
      { name: "Support channel", starter: "Community", pro: "Email + chat", enterprise: "Dedicated CSM + 24/7" },
      { name: "SSO + SAML", starter: false, pro: false, enterprise: true },
      { name: "Role-based permissions", starter: false, pro: "Standard", enterprise: "Custom roles" },
      { name: "Uptime SLA", starter: "-", pro: "99.5%", enterprise: "99.9%" },
      { name: "Audit log export", starter: false, pro: false, enterprise: true },
    ],
  },
];
