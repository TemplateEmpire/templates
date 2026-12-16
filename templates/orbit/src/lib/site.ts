/* DEMO_CONTENT
 * Single source of truth for brand strings, legal entity, navigation,
 * and compliance scaffolding referenced throughout the kit.
 *
 * IMPORTANT for developers: this kit ships the *structural* scaffold for UK,
 * EU, and US regulatory baselines. You are responsible for filling in
 * real values, choosing which regions apply to your audience, and
 * confirming wording with your own legal counsel. This is not legal
 * advice. See COMPLIANCE.md for the full breakdown.
 *
 * Replace mock project / task / team data via your project-management API.
 */
// ─── Site metadata ────────────────────────────────────────────────────────────
export const SITE = {
  name: "Orbit",
  tagline: "Clarity in motion.",
  description:
    "The project management tool built for engineering teams who ship. Kanban, timelines, sprints, and issue tracking, all connected.",
  url: "https://orbit.example",
  twitterHandle: "@orbit",

  // ── Legal (kit-side; pinned year for SSR-safe footer copyright) ──
  legal: {
    company: "Orbit Technologies, Inc.",
    year: "2026",
  },

  // ── Contact emails ─────────────────────────
  contact: {
    email: "hello@orbit.example",
    sales: "sales@orbit.example",
    privacy: "privacy@orbit.example",
    legal: "legal@orbit.example",
    security: "security@orbit.example",
    careers: "careers@orbit.example",
    pricing: "pricing@orbit.example",
    support: "support@orbit.example",
    phone: "+44 20 7946 1042",
  },

  // ── Legal entity (UK Companies Act §82) ──────────────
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
      agentEmail: "dmca@orbit.example",
      agentAddress: "REPLACE WITH AGENT MAILING ADDRESS",
    },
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

// ─── Navigation ───────────────────────────────────────────────────────────────
export const NAV_LINKS = [
  { label: "Features", href: "/features/" },
  { label: "Solutions", href: "/solutions/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Docs", href: "/docs/" },
  { label: "Blog", href: "/blog/" },
] as const;

// ─── Features ─────────────────────────────────────────────────────────────────
export const FEATURES = [
  {
    icon: "Kanban",
    title: "Kanban & Sprint boards",
    description:
      "Drag tasks across customisable columns. Add story points, assignees, and labels. Organise work the way your team thinks.",
  },
  {
    icon: "GanttChartSquare",
    title: "Timeline & Gantt view",
    description:
      "See every task, dependency, and milestone on a single horizontal canvas. Drag to reschedule. Spot conflicts before they happen.",
  },
  {
    icon: "GitBranch",
    title: "GitHub & Linear sync",
    description:
      "Link PRs to issues automatically. Merge a branch and the task moves itself. Zero manual updates, zero context switches.",
  },
  {
    icon: "BarChart2",
    title: "Velocity analytics",
    description:
      "Cycle time, throughput, and burndown, updated in real time. Know exactly how fast your team ships and where the friction is.",
  },
  {
    icon: "Bell",
    title: "Smart notifications",
    description:
      "Get alerted when it matters. Orbit filters signal from noise: mentions, blockers, and deadline changes. Nothing else.",
  },
  {
    icon: "Users",
    title: "Team workload view",
    description:
      "See who has bandwidth and who is overloaded at a glance. Balance assignments before engineers start dropping balls.",
  },
] as const;

// ─── Pricing tiers ────────────────────────────────────────────────────────────
export const PRICING_TIERS = [
  {
    name: "Free",
    price: 0,
    description: "For small teams getting started.",
    seats: "Up to 5 seats",
    features: [
      "Unlimited projects",
      "Kanban & list views",
      "5 GB file storage",
      "7-day activity history",
      "10 integrations",
    ],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: 18,
    description: "For growing teams that need more power.",
    seats: "Per seat / month",
    features: [
      "Everything in Free",
      "Timeline & Gantt view",
      "Unlimited history",
      "GitHub & Figma sync",
      "Velocity analytics",
      "Priority support",
      "Custom workflows",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: null,
    description: "For orgs that need control and compliance.",
    seats: "Custom pricing",
    features: [
      "Everything in Pro",
      "SSO & SCIM provisioning",
      "Audit logs",
      "Custom data retention",
      "Dedicated Slack channel",
      "SLA guarantee",
      "On-premise option",
    ],
    cta: "Talk to sales",
    highlighted: false,
  },
] as const;

// ─── Testimonials ─────────────────────────────────────────────────────────────
export const TESTIMONIALS = [
  {
    quote:
      "We migrated on a Friday and were fully up to speed by Monday. The kanban board is faster than anything I've used.",
    name: "Lena Park",
    role: "Engineering Lead",
    company: "Flux Technologies",
    avatar: "LP",
  },
  {
    quote:
      "The timeline view alone justified the switch. Our PMs can finally see dependency chains without wrestling with a spreadsheet.",
    name: "Marcus Reid",
    role: "CTO",
    company: "Strata AI",
    avatar: "MR",
  },
  {
    quote:
      "Velocity analytics changed how we do sprint planning. We stopped guessing capacity and started shipping on time.",
    name: "Priya Sharma",
    role: "Product Manager",
    company: "Orbit Labs",
    avatar: "PS",
  },
  {
    quote:
      "The GitHub sync is magic. PRs auto-close issues, branches map to tasks. It actually reduces the overhead I dreaded most.",
    name: "James Wu",
    role: "Senior Engineer",
    company: "Luminary Cloud",
    avatar: "JW",
  },
] as const;

// ─── Integrations ─────────────────────────────────────────────────────────────
export const INTEGRATIONS = [
  { name: "GitHub", category: "code" },
  { name: "GitLab", category: "code" },
  { name: "Slack", category: "comms" },
  { name: "Figma", category: "design" },
  { name: "Notion", category: "docs" },
  { name: "Loom", category: "video" },
  { name: "Zendesk", category: "support" },
  { name: "Datadog", category: "monitoring" },
] as const;

// ─── Blog posts ───────────────────────────────────────────────────────────────
export const BLOG_POSTS = [
  {
    slug: "cycle-time-vs-lead-time",
    title: "Cycle time vs lead time: which metric actually predicts shipping velocity?",
    excerpt:
      "Most teams track the wrong number. Here's how to read your data to find the real bottleneck hiding in your sprint.",
    date: "2026-05-18",
    readTime: 8,
    tags: ["Engineering", "Metrics"],
    author: "Lena Park",
    featured: true,
  },
  {
    slug: "github-sync-deep-dive",
    title: "A deep dive into Orbit's GitHub sync: how PR-to-issue mapping works",
    excerpt:
      "Branch naming conventions, webhook payloads, and the three matching strategies that auto-close issues on merge.",
    date: "2026-05-08",
    readTime: 6,
    tags: ["Product", "Engineering"],
    author: "Wei Zhang",
    featured: false,
  },
  {
    slug: "no-estimate-sprints",
    title: "We ran no-estimate sprints for three months. Here's what we learned.",
    excerpt:
      "Removing story points from our planning process felt reckless. The data at the end was surprising.",
    date: "2026-04-24",
    readTime: 5,
    tags: ["Process", "Agile"],
    author: "Priya Sharma",
    featured: false,
  },
  {
    slug: "timeline-view-design",
    title: "Designing the timeline view: 11 iterations to get dependency chains right",
    excerpt:
      "The gantt chart is one of the most information-dense UIs we've built. Here is the design history.",
    date: "2026-04-10",
    readTime: 7,
    tags: ["Design", "Product"],
    author: "Sara Chen",
    featured: false,
  },
  {
    slug: "workload-balancing",
    title: "How to use the workload view to stop burning out your best engineer",
    excerpt:
      "Uneven task distribution kills morale before it kills velocity. The workload view makes the invisible visible.",
    date: "2026-03-29",
    readTime: 4,
    tags: ["Process", "Teams"],
    author: "Marcus Reid",
    featured: false,
  },
] as const;

// ─── About — company stats ────────────────────────────────────────────────────
export const COMPANY_STATS = [
  { value: "1", label: "Place for issues, cycles and roadmaps" },
  { value: "5", label: "Seats on the free plan" },
  { value: "24/7", label: "Keyboard-first, always in sync" },
  { value: "$0", label: "To export your data" },
] as const;

// ─── About — values ───────────────────────────────────────────────────────────
export const COMPANY_VALUES = [
  {
    icon: "Zap",
    title: "Speed is a feature",
    description:
      "Every millisecond of latency is a tiny tax on your team's focus. We obsess over performance like it's a product requirement, because it is.",
  },
  {
    icon: "Eye",
    title: "Clarity over ceremony",
    description:
      "Status meetings exist to compensate for bad tooling. Orbit makes the work visible so you can cancel the standup.",
  },
  {
    icon: "Shield",
    title: "Your data, your rules",
    description:
      "No dark patterns, no data selling, no surprise retention policies. Enterprise-grade security for every plan.",
  },
  {
    icon: "Heart",
    title: "Built by engineers, for engineers",
    description:
      "Our founding team spent five years in the trenches before building this. Every design decision comes from lived frustration.",
  },
] as const;

// ─── About — team ─────────────────────────────────────────────────────────────
export const TEAM_MEMBERS = [
  {
    name: "Wei Zhang",
    role: "Co-founder & CEO",
    bio: "Previously engineering lead for developer workflow products. Ships code and strategy in equal measure.",
    avatar: "WZ",
  },
  {
    name: "Sara Chen",
    role: "Co-founder & Design",
    bio: "Designed Figma's collaboration layer before leaving to fix how teams see their work.",
    avatar: "SC",
  },
  {
    name: "Omar Hassan",
    role: "Head of Engineering",
    bio: "Distributed systems at scale. Believes the most important code is the code you don't have to write.",
    avatar: "OH",
  },
  {
    name: "Lena Park",
    role: "Head of Product",
    bio: "Two startups, one acquisition, and a very strong opinion about sprint planning ceremonies.",
    avatar: "LP",
  },
] as const;
