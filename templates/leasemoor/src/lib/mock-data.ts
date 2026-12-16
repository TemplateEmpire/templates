/* DEMO_CONTENT
 * Mock property listing / agent / lead / market fixtures used to
 * populate dashboard widgets and search results. All names, addresses,
 * prices, and contact details are fictional. Replace with a real
 * PropTech API before production use — emails here are placeholder
 * fixtures, not live mailboxes.
 */
// ─── Types ────────────────────────────────────────────────────────────────────

import type { PropertyArtVariant } from "@/components/ui/property-art";

export type PropertyStatus = "active" | "pending" | "sold" | "off-market";
export type PropertyType = "house" | "apartment" | "condo" | "commercial" | "townhouse";
export type LeadStatus = "new" | "contacted" | "viewing" | "offer" | "closed" | "lost";
export type LeadSource = "web" | "referral" | "zillow" | "mls" | "direct";
export type ShowingStatus = "confirmed" | "pending" | "cancelled";

export interface Property {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  status: PropertyStatus;
  type: PropertyType;
  /** Illustration shown where a listing photo would go. */
  art: PropertyArtVariant;
  daysOnMarket: number;
  agent: string;
  agentInitials: string;
  description: string;
  accentColor: string;
  yearBuilt: number;
  parkingSpaces: number;
  lotSize: string;
  virtualTourUrl?: string;
}

export interface Lead {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  propertyId?: string;
  propertyTitle?: string;
  lastContact: string;
  followUpDate: string;
  interestLevel: 1 | 2 | 3 | 4 | 5;
  notes: string;
}

export interface Showing {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyAddress: string;
  leadName: string;
  leadInitials: string;
  date: string;
  time: string;
  status: ShowingStatus;
  agentName: string;
}

export interface Agent {
  id: string;
  name: string;
  initials: string;
  role: string;
  avatarColor: string;
  activeListings: number;
  closedDeals: number;
  revenue: number;
  rating: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  authorInitials: string;
  date: string;
  readTime: number;
  tags: string[];
  featured?: boolean;
}

export interface PricingTier {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  listingLimit: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

// ─── Properties ───────────────────────────────────────────────────────────────

export const PROPERTIES: Property[] = [
  {
    id: "prop-001",
    title: "Modern Penthouse with City Views",
    address: "1240 Skyline Drive, Unit 42A",
    city: "San Francisco",
    state: "CA",
    price: 2_850_000,
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2_640,
    status: "active",
    art: "tower",
    type: "condo",
    daysOnMarket: 12,
    agent: "Sarah Mitchell",
    agentInitials: "SM",
    description:
      "Exceptional penthouse residence with panoramic bay views from every room. Floor-to-ceiling glass, chef's kitchen with Wolf appliances, primary suite with spa bath. Private rooftop terrace. Two concierge-staffed elevators.",
    accentColor: "var(--brand-accent)",
    yearBuilt: 2019,
    parkingSpaces: 2,
    lotSize: "N/A",
    virtualTourUrl: "#",
  },
  {
    id: "prop-002",
    title: "Craftsman Bungalow in Noe Valley",
    address: "432 Sanchez Street",
    city: "San Francisco",
    state: "CA",
    price: 1_495_000,
    bedrooms: 4,
    bathrooms: 2,
    sqft: 1_890,
    status: "pending",
    art: "house",
    type: "house",
    daysOnMarket: 8,
    agent: "Marcus Chen",
    agentInitials: "MC",
    description:
      "Beautifully restored 1920s Craftsman with original hardwood floors, box-beam ceilings, and built-in bookshelves. Updated kitchen and bathrooms while preserving period character. South-facing garden.",
    accentColor: "var(--chart-2)",
    yearBuilt: 1924,
    parkingSpaces: 1,
    lotSize: "2,800 sq ft",
  },
  {
    id: "prop-003",
    title: "Luxury Townhome: Pacific Heights",
    address: "2910 Broadway Street",
    city: "San Francisco",
    state: "CA",
    price: 3_200_000,
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3_100,
    status: "active",
    art: "townhouse",
    type: "townhouse",
    daysOnMarket: 22,
    agent: "Sarah Mitchell",
    agentInitials: "SM",
    description:
      "Four-level luxury townhome in the heart of Pacific Heights. Private elevator, chef's kitchen, media room, and a rooftop deck with Golden Gate Bridge peeks. Smart home integration throughout.",
    accentColor: "var(--status-active)",
    yearBuilt: 2016,
    parkingSpaces: 2,
    lotSize: "1,200 sq ft",
  },
  {
    id: "prop-004",
    title: "Converted Loft: SoMa District",
    address: "888 Brannan Street, Unit 215",
    city: "San Francisco",
    state: "CA",
    price: 975_000,
    bedrooms: 1,
    bathrooms: 2,
    sqft: 1_250,
    status: "active",
    art: "loft",
    type: "apartment",
    daysOnMarket: 5,
    agent: "Jordan Park",
    agentInitials: "JP",
    description:
      "Dramatic industrial loft with 14-foot ceilings, exposed concrete, and oversized windows. Open-plan living ideal for entertaining. Steps from Chase Center and Salesforce Park.",
    accentColor: "var(--brand-accent)",
    yearBuilt: 2003,
    parkingSpaces: 1,
    lotSize: "N/A",
  },
  {
    id: "prop-005",
    title: "Sunset District Family Home",
    address: "1847 46th Avenue",
    city: "San Francisco",
    state: "CA",
    price: 1_225_000,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1_580,
    status: "sold",
    art: "villa",
    type: "house",
    daysOnMarket: 4,
    agent: "Marcus Chen",
    agentInitials: "MC",
    description:
      "Classic Sunset home with updated kitchen, hardwood throughout, and a large backyard garden. Two-car garage. Walking distance to Ocean Beach and Irving Street restaurants.",
    accentColor: "var(--chart-2)",
    yearBuilt: 1952,
    parkingSpaces: 2,
    lotSize: "3,000 sq ft",
  },
  {
    id: "prop-006",
    title: "Mission District Mixed-Use Building",
    address: "3312 24th Street",
    city: "San Francisco",
    state: "CA",
    price: 4_750_000,
    bedrooms: 6,
    bathrooms: 5,
    sqft: 5_400,
    status: "off-market",
    art: "terrace",
    type: "commercial",
    daysOnMarket: 0,
    agent: "Sarah Mitchell",
    agentInitials: "SM",
    description:
      "Rare mixed-use building in the heart of the Mission. Ground floor retail with two residential floors above. Fully tenanted. 5.8% cap rate. Offered off-market to qualified buyers.",
    accentColor: "var(--text-tertiary)",
    yearBuilt: 1985,
    parkingSpaces: 0,
    lotSize: "4,200 sq ft",
  },
];

// ─── Leads ────────────────────────────────────────────────────────────────────

export const LEADS: Lead[] = [
  {
    id: "lead-001",
    name: "Alexandra Torres",
    initials: "AT",
    email: "a.torres@email.com",
    phone: "+1 (415) 813-0182",
    source: "web",
    status: "viewing",
    propertyId: "prop-001",
    propertyTitle: "Modern Penthouse with City Views",
    lastContact: "2 days ago",
    followUpDate: "Jan 28, 2025",
    interestLevel: 5,
    notes: "Pre-approved at $3M. Wants penthouse or top-floor unit only. Available weekends.",
  },
  {
    id: "lead-002",
    name: "David Kim",
    initials: "DK",
    email: "d.kim@techco.com",
    phone: "+1 (415) 813-0247",
    source: "referral",
    status: "offer",
    propertyId: "prop-002",
    propertyTitle: "Craftsman Bungalow in Noe Valley",
    lastContact: "1 day ago",
    followUpDate: "Jan 25, 2025",
    interestLevel: 5,
    notes: "Offer submitted at $1.52M. Contingency: inspection only. Close in 30 days.",
  },
  {
    id: "lead-003",
    name: "Priya Nair",
    initials: "PN",
    email: "priya.nair@gmail.com",
    phone: "+1 (415) 813-0093",
    source: "zillow",
    status: "contacted",
    propertyTitle: "2BR in Pacific Heights area",
    lastContact: "4 days ago",
    followUpDate: "Jan 30, 2025",
    interestLevel: 3,
    notes: "Budget $1.2-1.5M. First-time buyer. Wants 2+ bedrooms in Pacific Heights or Noe Valley.",
  },
  {
    id: "lead-004",
    name: "James Whitfield",
    initials: "JW",
    email: "j.whitfield@corp.io",
    phone: "+1 (415) 813-0361",
    source: "mls",
    status: "new",
    lastContact: "Today",
    followUpDate: "Jan 27, 2025",
    interestLevel: 2,
    notes: "Relocating from New York for tech role. Interested in SoMa or Hayes Valley.",
  },
  {
    id: "lead-005",
    name: "Chen Wei",
    initials: "CW",
    email: "c.wei@invest.hk",
    phone: "+1 (415) 813-0518",
    source: "direct",
    status: "closed",
    propertyId: "prop-005",
    propertyTitle: "Sunset District Family Home",
    lastContact: "2 weeks ago",
    followUpDate: "N/A",
    interestLevel: 5,
    notes: "Purchased Sunset home. Cash buyer. Interested in additional investment properties.",
  },
  {
    id: "lead-006",
    name: "Sophia Lane",
    initials: "SL",
    email: "sophialane@startup.co",
    phone: "+1 (415) 813-0729",
    source: "web",
    status: "contacted",
    lastContact: "3 days ago",
    followUpDate: "Feb 1, 2025",
    interestLevel: 3,
    notes: "Looking for a 1BR loft-style unit. Budget up to $1M. Remote worker, needs good natural light.",
  },
];

// ─── Showings ─────────────────────────────────────────────────────────────────

export const SHOWINGS: Showing[] = [
  {
    id: "show-001",
    propertyId: "prop-001",
    propertyTitle: "Modern Penthouse with City Views",
    propertyAddress: "1240 Skyline Drive, Unit 42A",
    leadName: "Alexandra Torres",
    leadInitials: "AT",
    date: "Tue, Jan 28",
    time: "2:00 PM",
    status: "confirmed",
    agentName: "Sarah Mitchell",
  },
  {
    id: "show-002",
    propertyId: "prop-003",
    propertyTitle: "Luxury Townhome: Pacific Heights",
    propertyAddress: "2910 Broadway Street",
    leadName: "David Kim",
    leadInitials: "DK",
    date: "Wed, Jan 29",
    time: "10:30 AM",
    status: "confirmed",
    agentName: "Sarah Mitchell",
  },
  {
    id: "show-003",
    propertyId: "prop-004",
    propertyTitle: "Converted Loft: SoMa District",
    propertyAddress: "888 Brannan Street, Unit 215",
    leadName: "Sophia Lane",
    leadInitials: "SL",
    date: "Wed, Jan 29",
    time: "3:30 PM",
    status: "pending",
    agentName: "Jordan Park",
  },
  {
    id: "show-004",
    propertyId: "prop-002",
    propertyTitle: "Craftsman Bungalow in Noe Valley",
    propertyAddress: "432 Sanchez Street",
    leadName: "Priya Nair",
    leadInitials: "PN",
    date: "Thu, Jan 30",
    time: "11:00 AM",
    status: "confirmed",
    agentName: "Marcus Chen",
  },
  {
    id: "show-005",
    propertyId: "prop-001",
    propertyTitle: "Modern Penthouse with City Views",
    propertyAddress: "1240 Skyline Drive, Unit 42A",
    leadName: "James Whitfield",
    leadInitials: "JW",
    date: "Fri, Jan 31",
    time: "4:00 PM",
    status: "pending",
    agentName: "Sarah Mitchell",
  },
];

// ─── Agents ───────────────────────────────────────────────────────────────────

export const AGENTS: Agent[] = [
  {
    id: "agent-001",
    name: "Sarah Mitchell",
    initials: "SM",
    role: "Senior Agent",
    avatarColor: "var(--brand-accent)",
    activeListings: 8,
    closedDeals: 24,
    revenue: 1_820_000,
    rating: 4.9,
  },
  {
    id: "agent-002",
    name: "Marcus Chen",
    initials: "MC",
    role: "Agent",
    avatarColor: "var(--chart-2)",
    activeListings: 5,
    closedDeals: 17,
    revenue: 1_240_000,
    rating: 4.8,
  },
  {
    id: "agent-003",
    name: "Jordan Park",
    initials: "JP",
    role: "Agent",
    avatarColor: "var(--status-active)",
    activeListings: 3,
    closedDeals: 11,
    revenue: 875_000,
    rating: 4.7,
  },
];

// ─── Blog Posts ───────────────────────────────────────────────────────────────

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "post-001",
    slug: "sf-market-q1-2025",
    title: "San Francisco Real Estate: How to Read the Q1 2025 Market",
    excerpt:
      "Three figures to pull from your own MLS, and how to turn them into advice for buyers and sellers on a single street.",
    author: "Sarah Mitchell",
    authorInitials: "SM",
    date: "Jan 22, 2025",
    readTime: 2,
    tags: ["Market Analysis", "San Francisco", "2025"],
    featured: true,
  },
  {
    id: "post-002",
    slug: "ai-real-estate-tools-2025",
    title: "Where AI Helps in Property Management, and Where It Does Not",
    excerpt:
      "Good first jobs to hand over, the decisions that need a person, and a three-week test before you pay for anything.",
    author: "Marcus Chen",
    authorInitials: "MC",
    date: "Jan 18, 2025",
    readTime: 2,
    tags: ["PropTech", "AI Tools", "Productivity"],
  },
  {
    id: "post-003",
    slug: "first-time-buyer-guide-2025",
    title: "The 2025 First-Time Buyer's Playbook: Pre-Approval to Closing",
    excerpt:
      "A clear order of events for agents who work with first-time buyers, from the lender's letter to the keys.",
    author: "Jordan Park",
    authorInitials: "JP",
    date: "Jan 14, 2025",
    readTime: 2,
    tags: ["Buyers Guide", "First-Time Buyers", "Process"],
  },
  {
    id: "post-004",
    slug: "luxury-listing-photography",
    title: "Listing Photography That Sells: A Room-by-Room Guide",
    excerpt:
      "What to do the day before, where to stand in each room, and what you should never edit out.",
    author: "Sarah Mitchell",
    authorInitials: "SM",
    date: "Jan 10, 2025",
    readTime: 2,
    tags: ["Marketing", "Photography", "Listings"],
  },
  {
    id: "post-005",
    slug: "mls-integration-guide",
    title: "MLS Integration 101: Syncing Your Listings Automatically",
    excerpt:
      "What to ask your board for, how to match the fields, and what to check once the feed is live.",
    author: "Marcus Chen",
    authorInitials: "MC",
    date: "Jan 6, 2025",
    readTime: 2,
    tags: ["Integrations", "MLS", "Workflow"],
  },
  {
    id: "post-006",
    slug: "lead-nurture-strategies",
    title: "From Cold Contact to Closed Deal: Lead Nurture That Works",
    excerpt:
      "Three simple follow-up plans, two messages that you can borrow, and how to know when to stop.",
    author: "Jordan Park",
    authorInitials: "JP",
    date: "Dec 28, 2024",
    readTime: 2,
    tags: ["Lead Management", "Sales", "CRM"],
  },
];

// ─── Pricing ──────────────────────────────────────────────────────────────────

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Agent",
    price: 39,
    period: "per month",
    description: "For solo agents managing their own listings and leads.",
    listingLimit: "Up to 10 active listings",
    features: [
      "10 active listings",
      "Lead CRM (up to 200 contacts)",
      "Showing scheduler",
      "Mobile-ready property pages",
      "Email notifications",
      "Leasemoor branding",
    ],
    cta: "Start free trial",
  },
  {
    id: "professional",
    name: "Professional",
    price: 89,
    period: "per month",
    description: "For growing agents and small teams who need more power.",
    listingLimit: "Up to 50 active listings",
    features: [
      "50 active listings",
      "Unlimited CRM contacts",
      "Team calendar & availability",
      "Automated follow-up sequences",
      "Map view for listings",
      "White-label property pages",
      "MLS auto-sync",
      "Priority support",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    id: "brokerage",
    name: "Brokerage",
    price: 249,
    period: "per month",
    description: "For brokerages and multi-agent teams at scale.",
    listingLimit: "Unlimited listings",
    features: [
      "Unlimited listings",
      "Up to 25 agents",
      "Broker dashboard & reporting",
      "Custom domain + full white-label",
      "Zillow & Realtor.com sync",
      "Advanced analytics",
      "Dedicated account manager",
      "API access",
      "SSO / SAML",
    ],
    cta: "Contact sales",
  },
];

// ─── Tenants ─────────────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  propertyAddress: string;
  unit: string;
  leaseStart: string;
  leaseEnd: string;
  monthlyRent: number;
  status: "current" | "late" | "notice" | "vacated";
  balance: number;
}

export const TENANTS: Tenant[] = [
  { id: "ten-001", name: "Rachel Dominguez", initials: "RD", email: "rachel.d@email.com", phone: "+1 (415) 813-0312", propertyAddress: "1240 Skyline Drive", unit: "42A", leaseStart: "Mar 1, 2024", leaseEnd: "Feb 28, 2025", monthlyRent: 4_200, status: "current", balance: 0 },
  { id: "ten-002", name: "Marcus Johnson", initials: "MJ", email: "m.johnson@corp.io", phone: "+1 (415) 813-0188", propertyAddress: "888 Brannan Street", unit: "215", leaseStart: "Jun 1, 2024", leaseEnd: "May 31, 2025", monthlyRent: 3_600, status: "late", balance: 3_600 },
  { id: "ten-003", name: "Aisha Patel", initials: "AP", email: "aisha.p@startup.co", phone: "+1 (415) 813-0441", propertyAddress: "432 Sanchez Street", unit: "1", leaseStart: "Jan 15, 2024", leaseEnd: "Jan 14, 2025", monthlyRent: 3_100, status: "notice", balance: 0 },
  { id: "ten-004", name: "Thomas Greene", initials: "TG", email: "t.greene@law.net", phone: "+1 (415) 813-0509", propertyAddress: "2910 Broadway Street", unit: "B", leaseStart: "Sep 1, 2023", leaseEnd: "Aug 31, 2025", monthlyRent: 5_800, status: "current", balance: 0 },
  { id: "ten-005", name: "Lily Chen", initials: "LC", email: "lily.c@design.co", phone: "+1 (415) 813-0672", propertyAddress: "1847 46th Avenue", unit: "Upper", leaseStart: "Apr 1, 2024", leaseEnd: "Mar 31, 2025", monthlyRent: 2_800, status: "current", balance: 0 },
];

// ─── Leases ──────────────────────────────────────────────────────────────────

export interface Lease {
  id: string;
  tenantName: string;
  propertyAddress: string;
  unit: string;
  type: "residential" | "commercial";
  startDate: string;
  endDate: string;
  monthlyRent: number;
  deposit: number;
  status: "active" | "expiring" | "expired" | "renewed";
}

export const LEASES: Lease[] = [
  { id: "lease-001", tenantName: "Rachel Dominguez", propertyAddress: "1240 Skyline Drive", unit: "42A", type: "residential", startDate: "Mar 1, 2024", endDate: "Feb 28, 2025", monthlyRent: 4_200, deposit: 8_400, status: "active" },
  { id: "lease-002", tenantName: "Marcus Johnson", propertyAddress: "888 Brannan Street", unit: "215", type: "residential", startDate: "Jun 1, 2024", endDate: "May 31, 2025", monthlyRent: 3_600, deposit: 7_200, status: "active" },
  { id: "lease-003", tenantName: "Aisha Patel", propertyAddress: "432 Sanchez Street", unit: "1", type: "residential", startDate: "Jan 15, 2024", endDate: "Jan 14, 2025", monthlyRent: 3_100, deposit: 6_200, status: "expiring" },
  { id: "lease-004", tenantName: "Thomas Greene", propertyAddress: "2910 Broadway Street", unit: "B", type: "residential", startDate: "Sep 1, 2023", endDate: "Aug 31, 2025", monthlyRent: 5_800, deposit: 11_600, status: "active" },
  { id: "lease-005", tenantName: "Bay Area Dental", propertyAddress: "3312 24th Street", unit: "Ground", type: "commercial", startDate: "Jan 1, 2023", endDate: "Dec 31, 2025", monthlyRent: 8_500, deposit: 25_500, status: "active" },
  { id: "lease-006", tenantName: "Lily Chen", propertyAddress: "1847 46th Avenue", unit: "Upper", type: "residential", startDate: "Apr 1, 2024", endDate: "Mar 31, 2025", monthlyRent: 2_800, deposit: 5_600, status: "active" },
];

// ─── Maintenance Requests ────────────────────────────────────────────────────

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  propertyAddress: string;
  unit: string;
  tenantName: string;
  priority: "low" | "medium" | "high" | "emergency";
  status: "open" | "in-progress" | "scheduled" | "completed";
  dateSubmitted: string;
  dateResolved?: string;
  assignedTo?: string;
  estimatedCost?: number;
}

export const MAINTENANCE_REQUESTS: MaintenanceRequest[] = [
  { id: "maint-001", title: "Water heater not working", description: "No hot water since yesterday morning.", propertyAddress: "1240 Skyline Drive", unit: "42A", tenantName: "Rachel Dominguez", priority: "high", status: "in-progress", dateSubmitted: "Jan 24, 2025", assignedTo: "Bay Plumbing Co.", estimatedCost: 450 },
  { id: "maint-002", title: "Garbage disposal jammed", description: "Kitchen disposal won't turn on.", propertyAddress: "888 Brannan Street", unit: "215", tenantName: "Marcus Johnson", priority: "medium", status: "scheduled", dateSubmitted: "Jan 22, 2025", assignedTo: "Mike's Appliance", estimatedCost: 180 },
  { id: "maint-003", title: "Window seal broken", description: "Living room window has a broken seal.", propertyAddress: "432 Sanchez Street", unit: "1", tenantName: "Aisha Patel", priority: "medium", status: "open", dateSubmitted: "Jan 20, 2025", estimatedCost: 320 },
  { id: "maint-004", title: "Ceiling leak in bathroom", description: "Water stain on ceiling, getting larger.", propertyAddress: "2910 Broadway Street", unit: "B", tenantName: "Thomas Greene", priority: "high", status: "in-progress", dateSubmitted: "Jan 18, 2025", assignedTo: "Roof Masters SF", estimatedCost: 1_200 },
  { id: "maint-005", title: "Dryer vent cleaning", description: "Annual dryer vent cleaning.", propertyAddress: "1847 46th Avenue", unit: "Upper", tenantName: "Lily Chen", priority: "low", status: "completed", dateSubmitted: "Jan 10, 2025", dateResolved: "Jan 14, 2025", assignedTo: "Clean Air Ducts", estimatedCost: 125 },
  { id: "maint-006", title: "Front door lock sticking", description: "Deadbolt is very hard to turn.", propertyAddress: "1240 Skyline Drive", unit: "42A", tenantName: "Rachel Dominguez", priority: "medium", status: "open", dateSubmitted: "Jan 25, 2025", estimatedCost: 200 },
];

// ─── Payments ────────────────────────────────────────────────────────────────

export interface Payment {
  id: string;
  tenantName: string;
  propertyAddress: string;
  amount: number;
  date: string;
  method: "bank-transfer" | "check" | "card" | "cash";
  status: "completed" | "pending" | "failed" | "refunded";
  type: "rent" | "deposit" | "late-fee" | "maintenance";
}

export const PAYMENTS: Payment[] = [
  { id: "pay-001", tenantName: "Rachel Dominguez", propertyAddress: "1240 Skyline Drive", amount: 4_200, date: "Jan 1, 2025", method: "bank-transfer", status: "completed", type: "rent" },
  { id: "pay-002", tenantName: "Thomas Greene", propertyAddress: "2910 Broadway Street", amount: 5_800, date: "Jan 1, 2025", method: "bank-transfer", status: "completed", type: "rent" },
  { id: "pay-003", tenantName: "Lily Chen", propertyAddress: "1847 46th Avenue", amount: 2_800, date: "Jan 3, 2025", method: "card", status: "completed", type: "rent" },
  { id: "pay-004", tenantName: "Aisha Patel", propertyAddress: "432 Sanchez Street", amount: 3_100, date: "Jan 1, 2025", method: "bank-transfer", status: "completed", type: "rent" },
  { id: "pay-005", tenantName: "Marcus Johnson", propertyAddress: "888 Brannan Street", amount: 3_600, date: "Jan 5, 2025", method: "check", status: "failed", type: "rent" },
  { id: "pay-006", tenantName: "Bay Area Dental", propertyAddress: "3312 24th Street", amount: 8_500, date: "Jan 1, 2025", method: "bank-transfer", status: "completed", type: "rent" },
  { id: "pay-007", tenantName: "Rachel Dominguez", propertyAddress: "1240 Skyline Drive", amount: 4_200, date: "Dec 1, 2024", method: "bank-transfer", status: "completed", type: "rent" },
  { id: "pay-008", tenantName: "Marcus Johnson", propertyAddress: "888 Brannan Street", amount: 150, date: "Jan 10, 2025", method: "card", status: "pending", type: "late-fee" },
];

// ─── Documents ───────────────────────────────────────────────────────────────

export interface PropertyDocument {
  id: string;
  name: string;
  type: "lease" | "inspection" | "insurance" | "tax" | "receipt" | "notice";
  propertyAddress: string;
  uploadDate: string;
  fileSize: string;
  uploadedBy: string;
}

export const PROPERTY_DOCUMENTS: PropertyDocument[] = [
  { id: "doc-001", name: "Lease Agreement: Dominguez", type: "lease", propertyAddress: "1240 Skyline Drive", uploadDate: "Mar 1, 2024", fileSize: "2.4 MB", uploadedBy: "Sarah Mitchell" },
  { id: "doc-002", name: "Property Inspection Report", type: "inspection", propertyAddress: "432 Sanchez Street", uploadDate: "Dec 15, 2024", fileSize: "5.1 MB", uploadedBy: "Marcus Chen" },
  { id: "doc-003", name: "Landlord Insurance Policy", type: "insurance", propertyAddress: "All Properties", uploadDate: "Jan 1, 2025", fileSize: "1.8 MB", uploadedBy: "Sarah Mitchell" },
  { id: "doc-004", name: "2024 Property Tax Statement", type: "tax", propertyAddress: "2910 Broadway Street", uploadDate: "Nov 30, 2024", fileSize: "340 KB", uploadedBy: "Sarah Mitchell" },
  { id: "doc-005", name: "Maintenance Receipt: Plumbing", type: "receipt", propertyAddress: "1240 Skyline Drive", uploadDate: "Jan 24, 2025", fileSize: "120 KB", uploadedBy: "Jordan Park" },
  { id: "doc-006", name: "30-Day Notice: Patel", type: "notice", propertyAddress: "432 Sanchez Street", uploadDate: "Jan 15, 2025", fileSize: "95 KB", uploadedBy: "Marcus Chen" },
  { id: "doc-007", name: "Commercial Lease: Bay Area Dental", type: "lease", propertyAddress: "3312 24th Street", uploadDate: "Jan 1, 2023", fileSize: "3.2 MB", uploadedBy: "Sarah Mitchell" },
];

// ─── Vacancies ───────────────────────────────────────────────────────────────

export interface Vacancy {
  id: string;
  propertyAddress: string;
  unit: string;
  type: PropertyType;
  availableDate: string;
  monthlyRent: number;
  daysVacant: number;
  status: "available" | "pending-turnover" | "under-renovation";
  bedrooms: number;
  bathrooms: number;
  sqft: number;
}

export const VACANCIES: Vacancy[] = [
  { id: "vac-001", propertyAddress: "432 Sanchez Street", unit: "2", type: "apartment", availableDate: "Feb 15, 2025", monthlyRent: 2_900, daysVacant: 0, status: "pending-turnover", bedrooms: 2, bathrooms: 1, sqft: 950 },
  { id: "vac-002", propertyAddress: "3312 24th Street", unit: "2F", type: "apartment", availableDate: "Mar 1, 2025", monthlyRent: 3_400, daysVacant: 18, status: "available", bedrooms: 2, bathrooms: 2, sqft: 1_100 },
  { id: "vac-003", propertyAddress: "1240 Skyline Drive", unit: "38B", type: "condo", availableDate: "Apr 1, 2025", monthlyRent: 3_800, daysVacant: 0, status: "under-renovation", bedrooms: 2, bathrooms: 2, sqft: 1_350 },
];

// ─── Dashboard KPIs ──────────────────────────────────────────────────────────

export const DASHBOARD_KPIS = {
  activeListings: 16,
  activeListingsDelta: "+3 this month",
  revenueThisMonth: 284_000,
  revenueThisMonthDelta: "+18% vs last month",
  leadsInPipeline: 34,
  leadsInPipelineDelta: "+7 this week",
  showingsThisWeek: 12,
  showingsThisWeekDelta: "5 confirmed today",
} as const;
