/* DEMO_CONTENT
 * Casewold pricing tiers, feature lists, and comparison table.
 * Replace plan names, prices, features, and caps with your own before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
export type Billing = "monthly" | "annual";

export const PLANS = [
  {
    name: "Solo",
    monthlyPrice: 49,
    annualPrice: 40,
    description: "For sole practitioners and small boutique practices.",
    cta: "Start free trial",
    ctaVariant: "glass" as const,
    href: "/register/",
    recommended: false,
    features: [
      "Up to 50 active matters",
      "Unlimited time entries",
      "Document vault (10 GB)",
      "Client directory (100 contacts)",
      "Basic reports",
      "PDF invoices",
      "Email support",
    ],
  },
  {
    name: "Firm",
    monthlyPrice: 149,
    annualPrice: 124,
    description: "For growing firms that need team workflows and advanced billing.",
    cta: "Start free trial",
    ctaVariant: "default" as const,
    href: "/register/",
    recommended: true,
    features: [
      "Unlimited active matters",
      "Unlimited time entries",
      "Document vault (100 GB)",
      "Unlimited contacts",
      "Full team collaboration",
      "LEDES invoice export",
      "Conflict checking",
      "Advanced reports & P&L",
      "Court calendar & deadline tracking",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    monthlyPrice: null,
    annualPrice: null,
    description: "For multi-office firms with custom workflows and compliance needs.",
    cta: "Talk to sales",
    ctaVariant: "outline" as const,
    href: "/contact/",
    recommended: false,
    features: [
      "Everything in Firm",
      "Unlimited storage",
      "SSO / SAML",
      "Custom matter fields",
      "Multi-office management",
      "Dedicated onboarding",
      "Target uptime (99.9%)",
      "API access",
      "Custom contract & billing",
    ],
  },
];

export const COMPARISON_FEATURES = [
  { category: "Matter Management", features: [
    { name: "Active matters", starter: "50", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Matter types", starter: "All", pro: "All + custom", enterprise: "All + custom" },
    { name: "Conflict checking", starter: "Basic", pro: "Full", enterprise: "Full + history" },
    { name: "Custom fields", starter: false, pro: true, enterprise: true },
    { name: "Kanban pipeline", starter: true, pro: true, enterprise: true },
    { name: "Deadline countdown badges", starter: true, pro: true, enterprise: true },
  ]},
  { category: "Time & Billing", features: [
    { name: "Time entries", starter: "Unlimited", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Invoice formats", starter: "PDF", pro: "PDF + LEDES 1998B/2000", enterprise: "PDF + LEDES + Custom" },
    { name: "UTBMS task codes", starter: false, pro: true, enterprise: true },
    { name: "Batch invoicing", starter: false, pro: true, enterprise: true },
    { name: "Invoice reminders", starter: false, pro: true, enterprise: true },
  ]},
  { category: "Documents & Contacts", features: [
    { name: "Document vault", starter: "10 GB", pro: "100 GB", enterprise: "Unlimited" },
    { name: "Version history", starter: "30 days", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "Contacts", starter: "100", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "File name search", starter: true, pro: true, enterprise: true },
    { name: "Matter-linked files", starter: true, pro: true, enterprise: true },
  ]},
  { category: "Reports & Compliance", features: [
    { name: "Basic reports", starter: true, pro: true, enterprise: true },
    { name: "Profitability reports", starter: false, pro: true, enterprise: true },
    { name: "Utilisation reports", starter: false, pro: true, enterprise: true },
    { name: "Audit log", starter: false, pro: true, enterprise: true },
  ]},
  { category: "Support & Security", features: [
    { name: "Support level", starter: "Email", pro: "Priority email + chat", enterprise: "Dedicated CSM" },
    { name: "SSO / SAML", starter: false, pro: false, enterprise: true },
    { name: "Target uptime", starter: "-", pro: "99.5%", enterprise: "99.9%" },
    { name: "Team members", starter: "1", pro: "Unlimited", enterprise: "Unlimited" },
    { name: "API access", starter: false, pro: false, enterprise: true },
  ]},
];
