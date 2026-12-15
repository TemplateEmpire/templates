/* DEMO_CONTENT
 * Locale pricing tiers, feature lists, and limits used by the pricing page
 * and the in-dashboard billing surfaces. Replace plan names, prices,
 * features, and caps with your own before shipping. See CUSTOMIZATION.md.
 *
 * Schema notes:
 *   - PLANS keys (`monthlyPrice`, `annualPrice`, `recommended`, etc.) feed
 *     `<PricingCard>` directly — keep the field shape stable.
 *   - COMPARISON_FEATURES uses internal column identifiers `starter`, `pro`,
 *     `enterprise` so `<PricingComparisonTable>`
 *     can read them positionally. The visible column labels live in the
 *     table component's TIERS array — change them there, not here.
 */
export type Billing = "monthly" | "annual";

export const PLANS = [
  {
    name: "Host",
    monthlyPrice: 49,
    annualPrice: 41,
    description: "For sole hosts and small portfolios up to 5 properties.",
    cta: "Start free trial",
    ctaVariant: "glass" as const,
    recommended: false,
    features: [
      "Up to 5 active properties",
      "All channel integrations (Airbnb, Booking.com, VRBO, Expedia, Direct)",
      "Two-way calendar sync",
      "Unified guest inbox",
      "Reservation timeline",
      "Housekeeping status board",
      "Basic revenue analytics",
      "Email support",
    ],
  },
  {
    name: "Manager",
    monthlyPrice: 129,
    annualPrice: 107,
    description: "For growing operators that need team workflows and advanced analytics.",
    cta: "Start free trial",
    ctaVariant: "default" as const,
    recommended: true,
    features: [
      "Up to 25 active properties",
      "Unlimited team seats",
      "Rate parity warnings",
      "Channel commission tracking",
      "Lead-time pricing curves",
      "Length-of-stay rules",
      "Bulk housekeeping reassign",
      "RevPAR / ADR / occupancy reports",
      "Priority email + chat support",
    ],
  },
  {
    name: "Enterprise",
    monthlyPrice: null,
    annualPrice: null,
    description: "For multi-region operators with bespoke workflows and SLAs.",
    cta: "Talk to sales",
    ctaVariant: "outline" as const,
    recommended: false,
    features: [
      "Everything in Manager",
      "Unlimited properties",
      "SSO / SAML",
      "Custom property fields",
      "Dedicated onboarding manager",
      "99.9% uptime SLA",
      "API access",
      "Custom contract & billing",
    ],
  },
] as const;

export const COMPARISON_FEATURES = [
  {
    category: "Properties & Listings",
    features: [
      { name: "Active properties",        starter: "Up to 5",   pro: "Up to 25",  enterprise: "Unlimited" },
      { name: "Photos per property",      starter: "Up to 30",  pro: "Unlimited", enterprise: "Unlimited" },
      { name: "Custom property fields",   starter: false,        pro: "5 fields",  enterprise: "Unlimited" },
      { name: "Multi-property bulk edit", starter: false,        pro: true,         enterprise: true },
      { name: "Property archive history", starter: "30 days",    pro: "1 year",     enterprise: "Unlimited" },
    ],
  },
  {
    category: "Channel Management",
    features: [
      { name: "Channels supported",            starter: "5", pro: "5", enterprise: "5 + custom" },
      { name: "Two-way calendar sync",         starter: true, pro: true, enterprise: true },
      { name: "Sync frequency",                starter: "Every 5 min", pro: "Every 1 min", enterprise: "Real-time" },
      { name: "Rate parity warnings",          starter: false, pro: true, enterprise: true },
      { name: "Channel commission tracking",   starter: false, pro: true, enterprise: true },
      { name: "Direct booking widget",         starter: true, pro: true, enterprise: true },
    ],
  },
  {
    category: "Reservations & Pricing",
    features: [
      { name: "Reservation timeline (Gantt)",  starter: true, pro: true, enterprise: true },
      { name: "Keyboard-extend bookings",      starter: false, pro: true, enterprise: true },
      { name: "Lead-time pricing curves",      starter: false, pro: true, enterprise: true },
      { name: "Length-of-stay rules",          starter: "Basic", pro: "Advanced", enterprise: "Advanced + scripts" },
      { name: "Seasonal rate templates",       starter: "3", pro: "Unlimited", enterprise: "Unlimited" },
    ],
  },
  {
    category: "Guests & Operations",
    features: [
      { name: "Unified guest inbox",           starter: true, pro: true, enterprise: true },
      { name: "Message templates",             starter: "10", pro: "Unlimited", enterprise: "Unlimited + branching" },
      { name: "Translation-ready templates",    starter: false, pro: true, enterprise: true },
      { name: "Housekeeping status board",     starter: true, pro: true, enterprise: true },
      { name: "Bulk housekeeping reassign",    starter: false, pro: true, enterprise: true },
    ],
  },
  {
    category: "Analytics & Reporting",
    features: [
      { name: "RevPAR / ADR / occupancy",      starter: "Basic", pro: "Full reports", enterprise: "Full + custom dashboards" },
      { name: "Booking source breakdown",      starter: false, pro: true, enterprise: true },
      { name: "Top-property ranking",          starter: false, pro: true, enterprise: true },
      { name: "Lead-time analytics",           starter: false, pro: true, enterprise: true },
      { name: "Data export (CSV / PDF)",       starter: "CSV", pro: "CSV + PDF", enterprise: "CSV + PDF + API" },
    ],
  },
  {
    category: "Support & Security",
    features: [
      { name: "Support level",                 starter: "Email",  pro: "Priority email + chat", enterprise: "Dedicated CSM" },
      { name: "SSO / SAML",                    starter: false,    pro: false,                    enterprise: true },
      { name: "Uptime SLA",                    starter: "-",       pro: "99.5%",                  enterprise: "99.9%" },
      { name: "API access",                    starter: false,    pro: false,                    enterprise: true },
      { name: "Data residency options",        starter: false,    pro: false,                    enterprise: true },
    ],
  },
];
