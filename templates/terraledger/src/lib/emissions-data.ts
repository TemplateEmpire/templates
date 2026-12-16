/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */

/**
 * Emissions Mock Data
 * All data is fictional and for demo purposes only.
 * CUSTOMISE: Replace with your API call — e.g. fetch('/api/emissions')
 */
/** Mock emissions data for dashboard screens */
import { BLOG_AUTHORS } from '@/lib/demo-personas';

export interface EmissionEntry {
  month: string;
  scope1: number;
  scope2: number;
  scope3: number;
}

export interface Vendor {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  category: string;
  annualTco2e: number;
  /** Approximate map position as percentage of SVG viewBox [x%, y%] */
  mapX: number;
  mapY: number;
  /** Geographic coordinates for 3-D globe */
  lat: number;
  lng: number;
}

export const MONTHLY_EMISSIONS: EmissionEntry[] = [
  { month: "Jan", scope1: 420, scope2: 310, scope3: 1840 },
  { month: "Feb", scope1: 398, scope2: 295, scope3: 1790 },
  { month: "Mar", scope1: 380, scope2: 278, scope3: 1720 },
  { month: "Apr", scope1: 365, scope2: 260, scope3: 1680 },
  { month: "May", scope1: 342, scope2: 248, scope3: 1640 },
  { month: "Jun", scope1: 328, scope2: 235, scope3: 1590 },
  { month: "Jul", scope1: 315, scope2: 224, scope3: 1550 },
  { month: "Aug", scope1: 302, scope2: 218, scope3: 1520 },
  { month: "Sep", scope1: 290, scope2: 210, scope3: 1480 },
  { month: "Oct", scope1: 278, scope2: 202, scope3: 1440 },
  { month: "Nov", scope1: 265, scope2: 195, scope3: 1400 },
  { month: "Dec", scope1: 252, scope2: 188, scope3: 1360 },
];

// CUSTOMISE: all metrics below are illustrative placeholders. Numbers are
// plausible-looking but fabricated. Replace with real measured data before
// exposing any dashboard view to end users — publishing fabricated CO2e
// figures creates regulatory and reputational risk.
export const YTD_TOTALS = {
  scope1: 3935,
  scope2: 2863,
  scope3: 19010,
  total: 25808,
  vsLastYear: -12.4,
  target: 22000,
};

export const TOP_SOURCES = [
  { name: "Natural Gas (Manufacturing)", tco2e: 1840, scope: 1 as const },
  { name: "Grid Electricity", tco2e: 1420, scope: 2 as const },
  { name: "Tier-1 Supplier: Anvil Components", tco2e: 4200, scope: 3 as const },
  { name: "Air Travel (Business)", tco2e: 890, scope: 3 as const },
  { name: "Diesel Fleet", tco2e: 760, scope: 1 as const },
];

export const VENDORS: Vendor[] = [
  { id: "v1", name: "Anvil Components",     country: "Germany",        countryCode: "DE", category: "Manufacturing", annualTco2e: 4200, mapX: 50.5, mapY: 28,  lat: 51.2,  lng:  10.4  },
  { id: "v2", name: "Pacific Steel Co.",    country: "China",          countryCode: "CN", category: "Raw Materials", annualTco2e: 6800, mapX: 77,   mapY: 32,  lat: 35.9,  lng: 104.2  },
  { id: "v3", name: "LogiFreight Ltd",      country: "Netherlands",    countryCode: "NL", category: "Logistics",    annualTco2e: 1200, mapX: 49.5, mapY: 26,  lat: 52.4,  lng:   4.9  },
  { id: "v4", name: "Green Textiles Inc.",  country: "Bangladesh",     countryCode: "BD", category: "Textiles",     annualTco2e: 3100, mapX: 71,   mapY: 40,  lat: 23.7,  lng:  90.4  },
  { id: "v5", name: "AmeriParts Corp",      country: "United States",  countryCode: "US", category: "Manufacturing", annualTco2e: 2400, mapX: 20,   mapY: 34,  lat: 37.1,  lng: -95.7  },
  { id: "v6", name: "Sao Paulo Metals",     country: "Brazil",         countryCode: "BR", category: "Raw Materials", annualTco2e: 1900, mapX: 29,   mapY: 60,  lat: -23.5, lng: -46.6  },
  { id: "v7", name: "CleanPrint Media",     country: "United Kingdom", countryCode: "GB", category: "Printing",     annualTco2e:  280, mapX: 48,   mapY: 24,  lat: 51.5,  lng:  -0.1  },
];

export const BLOG_POSTS = [
  {
    slug: "csrd-compliance-guide",
    title: "CSRD compliance: what every EU company must know before 2025",
    excerpt: "The Corporate Sustainability Reporting Directive is the biggest change to corporate reporting since Sarbanes-Oxley. Here is exactly what you need to do.",
    category: "Regulation",
    readTime: "9 min read",
    date: "2026-02-18",
    author: BLOG_AUTHORS.leaDubois,
  },
  {
    slug: "scope-3-emissions-methodology",
    title: "Measuring Scope 3 emissions: the definitive methodology guide",
    excerpt: "Scope 3 represents 70-90% of most companies' carbon footprint, yet it remains the hardest to measure. This guide breaks down every category with practical methodology recommendations.",
    category: "Methodology",
    readTime: "14 min read",
    date: "2026-02-05",
    author: BLOG_AUTHORS.jonasWeber,
  },
  {
    slug: "carbon-accounting-software",
    title: "Why spreadsheets are killing your ESG reporting program",
    excerpt: "Three years after your ESG commitment, you're still reconciling 47 spreadsheets every quarter. Here's the real cost of manual carbon accounting.",
    category: "Operations",
    readTime: "7 min read",
    date: "2026-01-22",
    author: BLOG_AUTHORS.amaraOsei,
  },
  {
    slug: "ghg-protocol-explained",
    title: "The GHG Protocol explained for non-scientists",
    excerpt: "The GHG Protocol Corporate Standard is the world's most widely used greenhouse gas accounting standard. Here's what your finance team actually needs to understand.",
    category: "Education",
    readTime: "8 min read",
    date: "2026-01-10",
    author: BLOG_AUTHORS.jonasWeber,
  },
  {
    slug: "net-zero-roadmap",
    title: "Building a credible net-zero roadmap: from commitment to action",
    excerpt: "Half of Fortune 500 companies have made net-zero commitments. Fewer than 10% have a credible roadmap. Here's how to build one that will survive scrutiny.",
    category: "Strategy",
    readTime: "11 min read",
    date: "2025-12-14",
    author: BLOG_AUTHORS.leaDubois,
  },
  {
    slug: "supply-chain-decarbonization",
    title: "Supply chain decarbonization: your biggest lever for Scope 3 reduction",
    excerpt: "For most manufacturers, upstream suppliers account for over 60% of total emissions. Engaging your supply chain isn't optional. It's where the reduction happens.",
    category: "Supply Chain",
    readTime: "10 min read",
    date: "2025-11-28",
    author: BLOG_AUTHORS.leaDubois,
  },
  {
    slug: "esg-reporting-automation",
    title: "ESG reporting automation: how AI is transforming sustainability disclosure",
    excerpt: "From automated data collection to AI-generated narrative disclosures, the technology stack for ESG reporting is maturing fast. Here's what's actually useful today.",
    category: "Technology",
    readTime: "8 min read",
    date: "2025-11-08",
    author: BLOG_AUTHORS.amaraOsei,
  },
] as const;

export type BlogPost = (typeof BLOG_POSTS)[number];