import { SITE_CONFIG as _BRAND_CONFIG } from "@/lib/site-config";
/* DEMO_CONTENT
 * Motif — Site data & mock content. All data below is fictional and intended
 * as reference material. Replace every field (SITE, case studies, team,
 * testimonials, journal posts, client list, services) with your own before
 * publishing. See DEMO_CONTENT.md for the full replacement checklist.
 *
 * Contents match the v2 research spec (07_research/vertical-research/
 * ui15-motif-decisions.md) — dark-permanent + single-accent, 3-pillar
 * services, "digital practice" positioning, 4-item navigation.
 */

// ─── Site metadata ────────────────────────────────────────────────────────────

export const SITE = {
  name: `${_BRAND_CONFIG.name}`,
  tagline: "A digital practice.",
  description:
    `${_BRAND_CONFIG.name} is a digital practice for brand, product, and motion.`,
  url: "https://motif.example",
  themeKey: "motif-theme",
  founded: 2016,

  // ── Legal (kit-side; pinned year for SSR-safe footer copyright) ──
  legal: {
    company: "Motif Studio Ltd",
    year: "2026",
  },

  // ── Contact emails ─────────────────────────
  // Mirrored from CONTACT export (which existing pages use) plus
  // other contact channels (privacy / legal / security).
  contact: {
    email: "hello@motif.example",
    sales: "hello@motif.example",
    privacy: "privacy@motif.example",
    legal: "legal@motif.example",
    security: "security@motif.example",
    phone: "+44 20 7946 1267",
  },

  // ── Legal entity (UK Companies Act §82) ──────────────
  // Full registered-entity block surfaced in the footer disclosure.
  // Defaults are deliberately obvious-fake so an unedited build is
  // visibly wrong rather than plausibly-real.
  legalEntity: {
    companyName: "REPLACE WITH YOUR LEGAL COMPANY NAME",
    companyNumber: "REPLACE WITH COMPANIES HOUSE / REGISTRATION NUMBER",
    placeOfRegistration: "REPLACE WITH PLACE OF REGISTRATION",
    registeredAddress: "REPLACE WITH YOUR REGISTERED ADDRESS",
    jurisdiction: "REPLACE WITH YOUR JURISDICTION",
    vatNumber: "",
    regulator: "",
    regulatorNumber: "",
  },

  regions: {
    uk: true,
    eu: true,
    us: true,
  },

  compliance: {
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@motif.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    /** Agencies typically don't sell PII for cross-context behavioural
     *  ads, but verify with counsel — flip ccpa.doNotSell if so. */
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    modernSlaveryStatementUrl: "",
  },

  cookieConsent: {
    enabled: false,
    version: 1,
  },
} as const;

// ─── Legal entity, read from SITE.legalEntity so there is one place to edit ──
//
// `companyName` falls back to `${_BRAND_CONFIG.name} Studio Ltd` when
// `SITE.legalEntity.companyName` still holds the obvious-fake "REPLACE WITH"
// placeholder, matching the footer's copyright-row fallback. The other
// fields render the placeholder verbatim on /terms/ + /privacy/ so an
// unedited kit is visibly broken in audit (same intent as the footer's
// registered-entity disclosure block).
const _entityName = SITE.legalEntity.companyName.startsWith("REPLACE")
  ? `${_BRAND_CONFIG.name} Studio Ltd`
  : SITE.legalEntity.companyName;

export const LEGAL_ENTITY = {
  companyName: _entityName,
  registeredAddress: SITE.legalEntity.registeredAddress,
  jurisdiction: SITE.legalEntity.jurisdiction,
} as const;

// ─── Navigation. Four items at most ──────────────────────────────

export interface NavLink {
  label: string;
  href: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: "Work", href: "/work/" },
  { label: "Services", href: "/services/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
];

// ─── Contact details ────────────────────────────────────────────────────────

export const CONTACT = {
  new: "new@motif.example",
  general: "hello@motif.example",
  press: "press@motif.example",
} as const;

export const OFFICES: { name: string; address: string; timezone: string }[] = [
  {
    name: "London",
    address: "1 Example Street, London",
    timezone: "GMT",
  },
  {
    name: "New York",
    address: "1 Example Avenue, New York",
    timezone: "EST",
  },
];

// ─── Case Studies ─────────────────────────────────────────────────────────────

export type CaseStudyCategory = "brand" | "digital" | "motion";

export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface CaseStudyTestimonial {
  quote: string;
  author: string;
  role: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  client: string;
  /** One-line descriptor shown under the client name on hero + card. */
  tagline: string;
  category: CaseStudyCategory;
  tags: string[];
  year: number;
  accentColor: string;
  gradientFrom: string;
  gradientTo: string;
  /** Short listing excerpt (1-2 sentences) for grid/card display. */
  excerpt: string;
  /** The brief — 2-3 paragraphs, specific problem. Research v2 §3 section 2. */
  brief: string;
  /** The strategic approach — concept-led, research §3 section 3. */
  strategy: string;
  /** Visual identity / core deliverable description — research §3 section 4. */
  identity: string;
  /** Deliverable list — research §3 section 5. */
  deliverablesList: string[];
  /** Large-number results — research §3 section 7 ("Outcomes"). */
  metrics: CaseStudyMetric[];
  /** Display-scale blockquote — research §3 section 8. */
  testimonial?: CaseStudyTestimonial;
  services: string[];
  featured: boolean;
}

// Demo content arrays (CASE_STUDIES, TEAM, TESTIMONIALS, BLOG_POSTS) live
// in ./demo-content-data.ts to keep this file focused on config. Re-exported
// here so existing `import { CASE_STUDIES } from "@/lib/site"` calls still
// resolve without a sweeping refactor.
export {
  CASE_STUDIES,
  TEAM,
  TESTIMONIALS,
  BLOG_POSTS,
} from "./demo-content-data";

// ─── Services — 3-pillar taxonomy ──────────────────────────

export interface Service {
  id: string;
  number: string;
  title: string;
  description: string;
  deliverables: string[];
}

export const SERVICES: Service[] = [
  {
    id: "brand",
    number: "01",
    title: "Brand",
    description:
      "Identity systems, naming, and verbal identity for organisations that need clarity at scale. We work from positioning outward. Every mark, every word, every surface earns its place.",
    deliverables: [
      "Brand strategy",
      "Visual identity",
      "Naming",
      "Verbal identity",
      "Guidelines",
    ],
  },
  {
    id: "digital",
    number: "02",
    title: "Digital",
    description:
      "Product design, web, and design systems for teams shipping ambitious software. We handle strategy, design, and engineering ourselves, so the handoffs are ours to manage, not yours.",
    deliverables: [
      "Product design",
      "Web design",
      "Design systems",
      "Prototyping",
      "Development",
    ],
  },
  {
    id: "motion",
    number: "03",
    title: "Motion",
    description:
      "Film, animation, and campaign work that extends identity into time-based media. Direction-led, execution-rigorous, built for the platforms where attention actually lives.",
    deliverables: [
      "Film direction",
      "Animation",
      "Campaign design",
      "Title sequences",
      "Motion identity",
    ],
  },
];

// ─── Process steps ──────────────────────────────────────────────────────────

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  duration: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Discovery",
    description:
      "We start by understanding the business, the market, and the users. Structured workshops, stakeholder interviews, and competitive audits build a picture of the real problem before we design anything.",
    duration: "2–3 weeks",
  },
  {
    number: "02",
    title: "Strategy",
    description:
      "Insights become direction. We define positioning, identify opportunities, and create a strategic framework so every design decision serves a purpose.",
    duration: "1–2 weeks",
  },
  {
    number: "03",
    title: "Concept",
    description:
      "Rapid visual exploration across 2–3 distinct directions. We present concepts with clear rationale. You see the thinking, not just the output.",
    duration: "2–3 weeks",
  },
  {
    number: "04",
    title: "Design & build",
    description:
      "The chosen direction is refined and expanded into a complete system. Design and engineering happen concurrently. No handoff wall.",
    duration: "6–10 weeks",
  },
  {
    number: "05",
    title: "Launch & measure",
    description:
      "We don't disappear after handoff. We support launch, monitor performance, and iterate on real data. The work isn't done until it's working.",
    duration: "Ongoing",
  },
];

// ─── Team ─────────────────────────────────────────────────────────────────────

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  bio: string;
  accentColor: string;
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  studySlug?: string;
}

// ─── Journal / Blog posts ───────────────────────────────────────────────────

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readMinutes: number;
  date: string;
  author: string;
  authorInitials: string;
  accentColor: string;
  featured: boolean;
}

// ─── Client names (for marquee / logo strip) ────────────────────────────────

export const CLIENT_NAMES: string[] = [
  "Nova Finance",
  "Bloom Health",
  "Meridian Collection",
  "Shift",
  "Onyx Protocol",
  "Vantage Global",
  "Sonder Studio",
  "Helix Labs",
];

// ─── Studio stats ─────────────────────────────────────────────────────────────

export const STUDIO_STATS = [
  { value: `${new Date().getFullYear() - SITE.founded}+`, label: "Years active" },
  { value: "40+", label: "Clients served" },
  { value: "3", label: "Continents" },
] as const;

// ─── Social links: Instagram, Vimeo, LinkedIn ──────

export interface SocialLink {
  label: string;
  href: string;
  icon: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { label: "Instagram", href: "https://instagram.com/motif.example", icon: "instagram" },
  { label: "Vimeo", href: "https://vimeo.com/motif", icon: "vimeo" },
  { label: "LinkedIn", href: "https://linkedin.com/company/motif", icon: "linkedin" },
  { label: "Are.na", href: "https://are.na/motif", icon: "arena" },
];

// Alias for components that import SITE_CONFIG.
export const SITE_CONFIG = SITE;
