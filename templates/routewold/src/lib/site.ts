/*
 * site.ts — demo content + re-exports from site-config.ts.
 *
 * The SITE object and SITE_CONFIG alias live in site-config.ts (the canonical
 * file). This file re-exports them for backward-compat with imports that use
 * "~/lib/site", then adds all the demo-content constants.
 *
 * FEATURES, PRICING_TIERS, TESTIMONIALS, INTEGRATIONS, BLOG_POSTS,
 * COMPANY_STATS, COMPANY_VALUES below are fictional and must be
 * replaced before publishing.
 */
export { SITE, SITE_CONFIG } from "./site-config";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/features/", label: "Features" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/enterprise/", label: "Enterprise" },
  { href: "/docs/", label: "Docs" },
] as const;

export const APP_NAV_LINKS = [
  { href: "/app/", label: "Fleet Overview", icon: "LayoutDashboard" },
  { href: "/app/fleet-map/", label: "Fleet Map", icon: "Map" },
  { href: "/app/vehicles/", label: "Vehicles", icon: "Truck" },
  { href: "/app/drivers/", label: "Drivers", icon: "Users" },
  { href: "/app/routes/", label: "Route Planner", icon: "Navigation2" },
  { href: "/app/route-optimizer/", label: "Route Optimiser", icon: "Sparkles" },
  { href: "/app/dispatch/", label: "Dispatch Board", icon: "Clipboard" },
  { href: "/app/shipments/", label: "Shipments", icon: "Package" },
  { href: "/app/deliveries/", label: "Deliveries", icon: "PackageCheck" },
  { href: "/app/maintenance/", label: "Maintenance", icon: "Wrench" },
  { href: "/app/fuel/", label: "Fuel Tracking", icon: "Fuel" },
  { href: "/app/compliance/", label: "Compliance", icon: "ShieldCheck" },
  { href: "/app/geofences/", label: "Geofences", icon: "ShieldAlert" },
  { href: "/app/warehouse/", label: "Warehouse", icon: "Warehouse" },
  { href: "/app/reports/", label: "Reports", icon: "BarChart3" },
  { href: "/app/alerts/", label: "Alerts", icon: "Bell" },
  { href: "/app/settings/", label: "Settings", icon: "Settings" },
] as const;

export interface Feature {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    id: "tracking",
    icon: "Navigation",
    title: "Real-time GPS Tracking",
    description:
      "Live vehicle positions updated every 30 seconds. See your entire fleet on one map with route overlays, delays flagged instantly.",
  },
  {
    id: "routing",
    icon: "Navigation2",
    title: "Smart Route Optimisation",
    description:
      "Multi-stop route solver with live traffic reroutes. Time-window and capacity constraints enforced.",
  },
  {
    id: "warehouse",
    icon: "Warehouse",
    title: "Warehouse Inventory",
    description:
      "Real-time stock levels across all locations. Low-stock alerts, inbound receiving logs, and outbound dispatch summaries.",
  },
  {
    id: "drivers",
    icon: "Users",
    title: "Driver Management",
    description:
      "Driver profiles, performance ratings, HOS compliance tracking, and instant comms, all inside the platform.",
  },
  {
    id: "analytics",
    icon: "BarChart3",
    title: "Operational Analytics",
    description:
      "On-time delivery rates, fuel efficiency, dwell times, and SLA performance, with exportable reports in one click.",
  },
  {
    id: "alerts",
    icon: "Bell",
    title: "Proactive Alerts",
    description:
      "Custom threshold alerts for delays, low fuel, customs holds, and critical stock. Push, email, and webhook delivery.",
  },
];

export interface PricingTier {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  highlighted: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    price: "Free",
    period: "",
    description: "For small operators testing the platform.",
    features: [
      "Up to 5 vehicles",
      "Real-time GPS tracking",
      "Basic route planning",
      "30-day shipment history",
      "Email support",
    ],
    cta: "Start free",
    highlighted: false,
  },
  {
    id: "growth",
    name: "Growth",
    price: "$29",
    period: "/vehicle/mo",
    description: "For growing fleets that need full visibility.",
    features: [
      "Up to 50 vehicles",
      "Smart route optimisation",
      "Warehouse inventory",
      "Custom alert rules",
      "Driver management",
      "API access",
      "Priority support",
    ],
    cta: "Start 14-day trial",
    highlighted: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For large logistics operations and 3PLs.",
    features: [
      "Unlimited vehicles",
      "Dedicated account manager",
      "Multi-depot support",
      "ERP & WMS integrations",
      "Custom SLA reporting",
      "White-label option",
      "24/7 phone support",
    ],
    cta: "Contact sales",
    highlighted: false,
  },
];

export interface Testimonial {
  id: string;
  name: string;
  title: string;
  company: string;
  quote: string;
  initials: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Mateo Silva",
    title: "Fleet Operations Manager",
    company: "Iron Route Logistics",
    initials: "MS",
    quote:
      "We cut our late deliveries by 31% in the first quarter. The alert system alone saved us three major SLA penalties.",
  },
  {
    id: "t2",
    name: "Priya Nair",
    title: "VP of Supply Chain",
    company: "Summit Cargo Co.",
    initials: "PN",
    quote:
      "We'd been using spreadsheets and WhatsApp for route updates. The platform replaced both overnight. The team adopted it in a day.",
  },
  {
    id: "t3",
    name: "Carlos Fuentes",
    title: "Head of Logistics",
    company: "HighGear Haulers",
    initials: "CF",
    quote:
      "The warehouse inventory module is superb. Low-stock alerts before we run out means we've had zero stock-outs since going live.",
  },
  {
    id: "t4",
    name: "Aisha Khan",
    title: "CTO",
    company: "AnchorLine Trucking",
    initials: "AK",
    quote:
      "The API is clean and well-documented. We built our custom customer portal on top of it in under a week.",
  },
];

export interface Integration {
  id: string;
  name: string;
  category: string;
}

// DEMO_CONTENT — these are generic CATEGORIES, not real partnerships.
// Replace with real commercial integrations you have in place before
// publishing; attach brand logos only with written permission from the
// partner. Asserting an unauthorised partnership is a legal risk.
export const INTEGRATIONS: Integration[] = [
  { id: "erp-1", name: "ERP Platform", category: "ERP" },
  { id: "crm-1", name: "CRM Platform", category: "CRM" },
  { id: "ecommerce-1", name: "E-commerce Platform", category: "E-commerce" },
  { id: "finance-1", name: "Accounting Platform", category: "Finance" },
  { id: "carrier-1", name: "Carrier API 1", category: "Carrier" },
  { id: "carrier-2", name: "Carrier API 2", category: "Carrier" },
  { id: "comms-1", name: "Team Chat", category: "Comms" },
  { id: "telematics-1", name: "Telematics Hardware", category: "Telematics" },
];

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
}

export const BLOG_POSTS: [BlogPost, ...BlogPost[]] = [
  {
    id: "b1",
    slug: "multi-stop-route-optimisation",
    title: "Multi-Stop Route Optimisation: A Practical Guide for Fleet Managers",
    excerpt:
      "Which limits to set first, why time at the kerb matters more than miles, and how to use what drivers know.",
    category: "Operations",
    readTime: "2 min",
    date: "2025-05-12",
  },
  {
    id: "b2",
    slug: "real-time-tracking-roi",
    title: "The ROI of Real-Time Fleet Tracking",
    excerpt:
      "Four places to look for savings, a fair one-month test, and what to tell drivers before you start.",
    category: "Strategy",
    readTime: "2 min",
    date: "2025-04-28",
  },
  {
    id: "b3",
    slug: "warehouse-inventory-best-practices",
    title: "Warehouse Inventory Best Practices for 2025",
    excerpt:
      "Cycle counts, a careful receiving dock, and finding the cause when the shelf and the system disagree.",
    category: "Warehouse",
    readTime: "2 min",
    date: "2025-04-10",
  },
  {
    id: "b4",
    slug: "supply-chain-resilience",
    title: "Building Supply Chain Resilience in an Uncertain World",
    excerpt:
      "How to find your weak points, write a one-page plan, and tell customers about a delay before they notice.",
    category: "Strategy",
    readTime: "2 min",
    date: "2025-03-22",
  },
];

// DEMO_CONTENT: sample product limits. Replace them with your own.
export const COMPANY_STATS = [
  { value: "50", label: "Stops per route" },
  { value: "14", label: "Day free trial" },
  { value: "24/7", label: "Live tracking" },
  { value: "2", label: "Mobile platforms" },
] as const;

export const COMPANY_VALUES = [
  {
    icon: "Zap",
    title: "Speed",
    description: "Fast data, fast decisions. We believe seconds matter in logistics.",
  },
  {
    icon: "Eye",
    title: "Transparency",
    description: "Full visibility for operators, drivers, and customers alike.",
  },
  {
    icon: "Shield",
    title: "Reliability",
    description: "Your fleet runs day and night, so the platform is built to as well.",
  },
  {
    icon: "Leaf",
    title: "Sustainability",
    description: "Route optimisation reduces emissions: better for business and the planet.",
  },
] as const;
