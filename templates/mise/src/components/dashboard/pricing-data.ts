/* DEMO_CONTENT
 * Sample pricing tiers, feature lists, and limits used by the pricing page
 * and dashboard billing surfaces. Replace plan names, prices, features, and
 * caps with your own before shipping. See CUSTOMIZATION.md for guidance.
 */
export type Billing = "monthly" | "annual";

export const PLANS = [
  {
    name: "Starter",
    monthlyPrice: 39,
    annualPrice: 32,
    description: "For single venues: full-service restaurants, cafés, and bars under 60 covers.",
    cta: "Start free trial",
    ctaVariant: "glass" as const,
    recommended: false,
    features: [
      "1 venue · up to 60 covers per service",
      "Floor plan reservations",
      "Digital menu builder",
      "Kitchen display (1 station)",
      "Inventory & waste log",
      "Basic analytics",
      "Email support",
    ],
  },
  {
    name: "Growth",
    monthlyPrice: 89,
    annualPrice: 74,
    description: "For busy independents: full kitchen routing, allergen tracking, and staff scheduling.",
    cta: "Start free trial",
    ctaVariant: "default" as const,
    recommended: true,
    features: [
      "1 venue · unlimited covers",
      "Multi-station kitchen display",
      "Allergen & dietary tags",
      "Shift scheduling & labour cost",
      "Review aggregation across leading platforms",
      "Revenue heatmap & turn-time analytics",
      "POS integrations",
      "Priority support",
    ],
  },
  {
    name: "Multi-site",
    monthlyPrice: 199,
    annualPrice: 169,
    description: "For groups and franchises: central menu management and cross-venue reporting.",
    cta: "Talk to sales",
    ctaVariant: "outline" as const,
    recommended: false,
    features: [
      "Unlimited venues (per-venue pricing)",
      "Centralised menu sync",
      "Group-level reporting & benchmarking",
      "Role-based access by venue",
      "SSO / SAML",
      "Custom integrations",
      "Dedicated onboarding",
      "99.9% uptime SLA",
      "Account manager",
    ],
  },
] as const;

export const COMPARISON_FEATURES = [
  { category: "Reservations & Floor Plan", features: [
    { name: "Venues per account",         starter: "1",        pro: "1",        enterprise: "Unlimited" },
    { name: "Tables on the floor plan",   starter: "Up to 30", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Walk-in queue",              starter: true,       pro: true,        enterprise: true },
    { name: "Third-party reservation sync: tier 1",   starter: true,       pro: true,        enterprise: true },
    { name: "Third-party reservation sync: tier 2",   starter: false,      pro: true,        enterprise: true },
    { name: "Waitlist SMS",               starter: false,      pro: true,        enterprise: true },
  ]},
  { category: "Menu & Kitchen", features: [
    { name: "Menu items",                 starter: "Up to 50", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Kitchen-display stations",   starter: "1",        pro: "Up to 6",   enterprise: "Unlimited" },
    { name: "Allergen + dietary tags",    starter: "Basic 4",  pro: "Full 12",   enterprise: "Full 12 + custom" },
    { name: "86'd item flow",             starter: true,       pro: true,        enterprise: true },
    { name: "Modifier sets",              starter: false,      pro: true,        enterprise: true },
  ]},
  { category: "Operations", features: [
    { name: "Inventory items",            starter: "Up to 100", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Waste log + reasons",        starter: true,        pro: true,        enterprise: true },
    { name: "Staff scheduling",           starter: false,       pro: true,        enterprise: true },
    { name: "Labour-cost reporting",      starter: false,       pro: true,        enterprise: true },
    { name: "Shift-swap requests",        starter: false,       pro: true,        enterprise: true },
  ]},
  { category: "Analytics", features: [
    { name: "Cover & turn-time analytics", starter: "30-day",   pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Revenue heatmap",             starter: false,      pro: true,        enterprise: true },
    { name: "Avg-spend per head",          starter: true,       pro: true,        enterprise: true },
    { name: "Multi-venue reporting",       starter: false,      pro: false,       enterprise: true },
    { name: "Custom dashboard exports",    starter: false,      pro: true,        enterprise: true },
  ]},
  { category: "Support & Security", features: [
    { name: "Support level",          starter: "Email",       pro: "Priority email + chat", enterprise: "Account manager" },
    { name: "SSO / SAML",             starter: false,         pro: false,                   enterprise: true },
    { name: "Uptime SLA",             starter: "-",      pro: "99.5%",                 enterprise: "99.9%" },
    { name: "SOC 2 report access",    starter: false,         pro: true,                    enterprise: true },
  ]},
];
