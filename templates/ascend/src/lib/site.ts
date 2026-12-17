/* DEMO_CONTENT
 * Single source of truth for brand strings, legal entity, navigation,
 * and compliance scaffolding referenced throughout the kit.
 *
 * IMPORTANT: this kit ships the *structural* scaffold for UK,
 * EU, and US regulatory baselines. You are responsible for filling in
 * real values, choosing which regions apply to your audience, and
 * confirming wording with your own legal counsel. This is not legal
 * advice. See COMPLIANCE.md for the full breakdown.
 *
 * Replace mock course / instructor / enrollment data via your LMS API.
 */

export const SITE_CONFIG = {
  name: "Ascend",
  tagline: "Close the skills gap. Accelerate your team.",
  description:
    "The corporate reskilling platform that maps your team's skill gaps, delivers targeted micro-courses, and proves ROI with verified credentials.",
  url: "https://ascend.example",
  ogImage: "/og.png",

  // ── Legal (pinned year for footer copyright) ─────────
  legal: {
    company: "Ascend, Inc.",
    year: "2026",
  },

  // ── Contact emails ─────────────────────────
  contact: {
    email: "hello@ascend.example",
    sales: "sales@ascend.example",
    privacy: "privacy@ascend.example",
    legal: "legal@ascend.example",
    security: "security@ascend.example",
    phone: "+44 20 7946 0815",
  },

  // ── Legal entity ──────────────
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

  // ── Regions you operate in ──────────────────────────────────────
  regions: {
    uk: true,
    eu: true,
    us: true,
  },

  // ── Compliance scaffolding details ─────────────────────────────
  compliance: {
    dmca: {
      agentName: "REPLACE WITH DESIGNATED COPYRIGHT AGENT NAME",
      agentEmail: "dmca@ascend.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
    ccpa: {
      doNotSell: false,
      sensitivePII: false,
    },
    modernSlaveryStatementUrl: "",
  },

  // ── Cookie consent ── Kit ships no analytics by default, so the banner is
  // OFF. Flip `enabled: true` once you wire actual analytics / marketing
  // scripts.
  cookieConsent: {
    enabled: false,
    version: 1,
  },
} as const;

// next.config.ts has `trailingSlash: true` — every internal href uses
// the `/path/` form so static export emits the correct .html and avoids
// host-specific redirect dependencies.
export const NAV_LINKS = [
  { label: "Features", href: "/features/" },
  { label: "Solutions", href: "/solutions/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Docs", href: "/docs/" },
  { label: "Blog", href: "/blog/" },
] as const;

export const DASHBOARD_NAV_LINKS = [
  { label: "Dashboard", href: "/dashboard/", icon: "LayoutDashboard" },
  { label: "Course Catalogue", href: "/dashboard/catalog/", icon: "Library" },
  { label: "Skill Matrix", href: "/dashboard/skill-matrix/", icon: "Grid3X3" },
  { label: "Course Builder", href: "/dashboard/course-builder/", icon: "BlocksIcon" },
  { label: "Student Roster", href: "/dashboard/roster/", icon: "Users" },
  { label: "Gradebook", href: "/dashboard/gradebook/", icon: "ClipboardList" },
  { label: "Assessments", href: "/dashboard/assessments/", icon: "FileCheck" },
  { label: "Credentials", href: "/dashboard/credentials/", icon: "Award" },
  { label: "Forums", href: "/dashboard/forums/", icon: "MessageSquare" },
  { label: "Video Library", href: "/dashboard/videos/", icon: "PlayCircle" },
  { label: "Analytics", href: "/dashboard/analytics/", icon: "BarChart3" },
  { label: "Settings", href: "/dashboard/settings/", icon: "Settings" },
] as const;
