/* DEMO_CONTENT
 * Sample pricing tiers, feature lists, and limits used by the pricing page
 * and dashboard billing surfaces. Replace plan names, prices, features, and
 * caps with your own before shipping. See CUSTOMIZATION.md for guidance.
 */
export type Billing = "monthly" | "annual";

export const PLANS = [
  {
    name: "Starter",
    monthlyPrice: 0,
    annualPrice: 0,
    description: "Everything you need to take your first booking.",
    cta: "Start free trial",
    ctaVariant: "glass" as const,
    recommended: false,
    features: [
      "Up to 50 bookings/month",
      "Client profiles",
      "Payment processing",
      "Email reminders",
      "Mobile-friendly booking page",
      "Email support",
    ],
  },
  {
    name: "Pro",
    monthlyPrice: 29,
    annualPrice: 23,
    description: "For growing businesses that need more power.",
    cta: "Start free trial",
    ctaVariant: "default" as const,
    recommended: true,
    features: [
      "Unlimited bookings",
      "SMS reminders",
      "Review aggregation",
      "Loyalty tier badges",
      "Packages & bundles",
      "Google Calendar sync",
      "Stripe payouts",
      "Priority support",
    ],
  },
  {
    name: "Team",
    monthlyPrice: 79,
    annualPrice: 63,
    description: "Multi-staff businesses and studios.",
    cta: "Start free trial",
    ctaVariant: "outline" as const,
    recommended: false,
    features: [
      "Everything in Pro",
      "Up to 10 staff members",
      "Per-staff calendars",
      "Role permissions",
      "Advanced reporting",
      "Custom booking page domain",
      "Dedicated onboarding call",
    ],
  },
] as const;

export const COMPARISON_FEATURES = [
  {
    category: "Bookings",
    features: [
      { name: "Monthly bookings", starter: "50", pro: "Unlimited", enterprise: "Unlimited" },
      { name: "Self-booking page", starter: true, pro: true, enterprise: true },
      { name: "Calendar sync (Google)", starter: false, pro: true, enterprise: true },
      { name: "Recurring appointments", starter: false, pro: true, enterprise: true },
      { name: "Drag-to-reschedule", starter: true, pro: true, enterprise: true },
      { name: "Unconfirmed booking flow", starter: false, pro: true, enterprise: true },
    ],
  },
  {
    category: "Clients & CRM",
    features: [
      { name: "Client profiles", starter: true, pro: true, enterprise: true },
      { name: "Visit history timeline", starter: true, pro: true, enterprise: true },
      { name: "Client notes", starter: true, pro: true, enterprise: true },
      { name: "Loyalty tier badges", starter: false, pro: true, enterprise: true },
      { name: "Client search & filters", starter: true, pro: true, enterprise: true },
    ],
  },
  {
    category: "Payments",
    features: [
      { name: "Card payments (Stripe)", starter: true, pro: true, enterprise: true },
      { name: "Deposits at booking", starter: false, pro: true, enterprise: true },
      { name: "Tip collection", starter: false, pro: true, enterprise: true },
      { name: "Automatic receipts", starter: true, pro: true, enterprise: true },
      { name: "Payout schedule", starter: "7 days", pro: "Next day", enterprise: "Next day" },
    ],
  },
  {
    category: "Reminders & Reviews",
    features: [
      { name: "Email reminders", starter: true, pro: true, enterprise: true },
      { name: "SMS reminders", starter: false, pro: true, enterprise: true },
      { name: "Review aggregation", starter: false, pro: true, enterprise: true },
      { name: "Review response composer", starter: false, pro: true, enterprise: true },
      { name: "No-show protection", starter: false, pro: true, enterprise: true },
    ],
  },
  {
    category: "Staff & Support",
    features: [
      { name: "Staff accounts", starter: "1", pro: "1", enterprise: "Up to 10" },
      { name: "Per-staff calendars", starter: false, pro: false, enterprise: true },
      { name: "Role permissions", starter: false, pro: false, enterprise: true },
      { name: "Support", starter: "Email", pro: "Priority email + chat", enterprise: "Dedicated CSM" },
      { name: "Onboarding", starter: "Self-serve", pro: "Video guides", enterprise: "Live call" },
    ],
  },
];
