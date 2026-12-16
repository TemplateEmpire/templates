/* DEMO_CONTENT
 * Motif — Demo arrays for case studies, team, testimonials, and journal.
 *
 * EVERY entry below is FICTIONAL. Before publishing you must replace every
 * field with your own content.
 * Type definitions live in ./site.ts.
 */

import type {
  BlogPost,
  CaseStudy,
  TeamMember,
  Testimonial,
} from "./site";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT
 * Three sample case studies. None are real clients.
 * Specific metrics ("94% adoption", "2.4M impressions", "12 min sell-out")
 * ship with the kit as voice examples — DO NOT SHIP THESE UNCHANGED.
 */
export const CASE_STUDIES: CaseStudy[] = [
  // DEMO_CONTENT — FICTIONAL CLIENT. Replace every field before publishing.
  {
    slug: "vellichor",
    client: "Vellichor",
    tagline: "The architecture of modern silence.",
    title: "Invisible luxury for the first absolute-silence material.",
    category: "brand",
    tags: ["Brand Identity", "Typography", "Packaging"],
    year: 2025,
    accentColor: "oklch(0.72 0.06 265)",
    gradientFrom: "oklch(0.12 0.03 265)",
    gradientTo: "oklch(0.06 0 0)",
    excerpt:
      "A typographic brand system for the world's first absolute acoustic-dampening material. Negative space as both product and principle.",
    brief:
      "Vellichor engineered the world's first absolute acoustic-dampening material for commercial interiors. Their visual identity was anchored in legacy manufacturing tropes and industrial supply chains, positioning them alongside construction supplies rather than elite architectural finishes. They required a brand system that communicated invisible luxury and placed their materials in the same frame of reference as premium finishes like Vola or Bulthaup.",
    strategy:
      "We focused entirely on the concept of negative space. If the physical product removes noise, the digital brand must remove friction. We stripped away all primary colours, relying exclusively on topographical textures, shadow play, and structural typography. The logo acts as a sound wave flattening into a straight line, a visual of silence itself.",
    identity:
      "The typography system is set entirely in tightly tracked Söhne, conveying the precision of Swiss engineering without borrowing its neutrality. A WebGL sound-simulation environment lets architects preview acoustic dampening across their own floor plans before specification. The physical sample-box packaging mirrors the digital system, raw aluminium, debossed marks, zero coloured ink.",
    deliverablesList: [
      "Typographic identity system",
      "Digital platform + case-study engine",
      "WebGL sound-simulation environment",
      "Sample-box packaging",
    ],
    metrics: [
      { value: "4×", label: "Secured investment to scale operations" },
      { value: "400%", label: "Increase in architectural inbound" },
      { value: "SOTM", label: "Sample design award, site of the month" },
    ],
    testimonial: {
      quote:
        "The studio didn't just redesign our logo; they restructured how the architectural world perceives sound as a premium commodity. The identity is as quiet and commanding as our product.",
      author: "Alejandro Vos",
      role: "CEO, Vellichor",
    },
    services: ["Brand Strategy", "Visual Identity", "Digital Platform", "Packaging"],
    featured: true,
  },
  // DEMO_CONTENT — FICTIONAL CLIENT. Replace every field before publishing.
  {
    slug: "aura",
    client: "Aura",
    tagline: "The operating system for autonomous capital.",
    title: "Interface modularisation for the most powerful trading engine on the market.",
    category: "digital",
    tags: ["Product Design", "Design System", "Data Visualisation"],
    year: 2025,
    accentColor: "oklch(0.70 0.18 265)",
    gradientFrom: "oklch(0.11 0.05 265)",
    gradientTo: "oklch(0.06 0 0)",
    excerpt:
      "A ground-up redesign of Aura's algorithmic trading platform. Six-week onboarding replaced with day-one competence.",
    brief:
      "Aura's algorithmic trading platform was the most powerful engine on the market, but its legacy interface actively alienated institutional traders, requiring a six-week training onboarding process. Every new hire at client firms represented a revenue gap before productivity. The platform's technical excellence was being undermined by its own interface.",
    strategy:
      "We initiated an ethnographic study, tracking the eye movements of institutional traders over ten-hour market sessions. The directive was to completely rethink the UX logic of high-frequency platforms, prioritising cognitive ease during high-stress market volatility. The resulting system surfaces only critical delta metrics and hides secondary data behind intuitive hover states, visible when needed, invisible when not.",
    identity:
      "The design system aggressively modularises the dashboard. Dark-mode-first to reduce ocular fatigue across ten-hour sessions. A bespoke data-visualisation engine running on HTML5 Canvas renders order-book depth without frame drops. Every colour in the system is assigned to a specific data delta, red is loss, green is gain, and nothing else wears those hues.",
    deliverablesList: [
      "React-based UI component library",
      "UX behavioural mapping & observation synthesis",
      "Bespoke data-visualisation engine (HTML5 Canvas)",
      "Onboarding reduction programme",
    ],
    metrics: [
      { value: "12ms", label: "Reduction in critical action time-to-execute" },
      { value: "94%", label: "User adoption within 30 days of rollout" },
      { value: "Zero", label: "Navigation-related support tickets post-launch" },
    ],
    testimonial: {
      quote:
        "An interface so intuitive it feels telepathic. They turned a complex financial instrument into a consumer-grade experience without sacrificing a single data point.",
      author: "Priya Ramanathan",
      role: "Head of Product, Aura",
    },
    services: ["Product Design", "Design System", "UX Research", "Data Visualisation"],
    featured: true,
  },
  // DEMO_CONTENT — FICTIONAL CLIENT. Replace every field before publishing.
  {
    slug: "kinetic",
    client: "Kinetic",
    tagline: "Motion without limits.",
    title: "A launch film and interactive microsite for a carbon-fibre racing frame.",
    category: "motion",
    tags: ["Campaign", "Film", "Interactive"],
    year: 2024,
    accentColor: "oklch(0.68 0.20 28)",
    gradientFrom: "oklch(0.11 0.06 28)",
    gradientTo: "oklch(0.06 0 0)",
    excerpt:
      "A CGI film built in Unreal Engine and a WebGL microsite that let users manipulate aerodynamic drag in real time. Sold out in twelve minutes.",
    brief:
      "To launch Kinetic's flagship carbon-fibre racing frame, we needed an artifact that moved as fast as the physical product. The campaign needed to bypass traditional cycling media entirely and launch directly into global hype-culture, a segment that treats cycling as fashion, not sport. Pre-orders had to convert the moment the film went live.",
    strategy:
      "A 60-second CGI film built entirely in Unreal Engine. We took the exact aerodynamic stress points from Kinetic's CAD files and turned that raw data into a visual language of fluid dynamics and distortion. The film never explains the product. It demonstrates what the product makes possible. The technical truth becomes the emotional register.",
    identity:
      "The film is paired with a WebGL-powered interactive microsite where users can manipulate the aerodynamic drag of the frame in real-time within their browser. Zero supporting copy on the landing page. The product name, a price, and a single action: reserve.",
    deliverablesList: [
      "60-second launch film",
      "15-second kinetic-typography social cutdowns",
      "WebGL interactive microsite",
      "Pre-order conversion flow",
    ],
    metrics: [
      { value: "2.4M", label: "Impressions in the first 48 hours" },
      { value: "12 min", label: "Time to sell out global inventory" },
      { value: "0", label: "Words of supporting copy on the landing page" },
    ],
    services: ["Film Direction", "Motion Design", "Interactive", "Campaign Strategy"],
    featured: false,
  },
];

/* DEMO_CONTENT — Fictional team. Replace every entry with your own people. */
export const TEAM: TeamMember[] = [
  {
    id: "t1",
    name: "Lena Haupt",
    initials: "LH",
    role: "Founding partner, creative director",
    bio: "Eighteen years building brand systems for category-defining companies.",
    accentColor: "oklch(0.70 0.20 200)",
  },
  {
    id: "t2",
    name: "Marcus Webb",
    initials: "MW",
    role: "Founding partner, technology director",
    bio: "Engineering lead turned studio founder. Believes technology should disappear and let humans shine.",
    accentColor: "oklch(0.68 0.22 270)",
  },
  {
    id: "t3",
    name: "Yuki Tanaka",
    initials: "YT",
    role: "Head of product design",
    bio: "Craft-obsessed designer with a psychology background. Former design lead at two category-defining consumer apps.",
    accentColor: "oklch(0.78 0.16 155)",
  },
  {
    id: "t4",
    name: "Adaeze Obi",
    initials: "AO",
    role: "Head of strategy",
    bio: "Strategist with a decade in brand consulting. Most brand problems are positioning problems.",
    accentColor: "oklch(0.88 0.24 130)",
  },
  {
    id: "t5",
    name: "Theo Larsen",
    initials: "TL",
    role: "Lead engineer",
    bio: "Full-stack engineer specialising in Next.js and design-system infrastructure. Performance obsessive.",
    accentColor: "oklch(0.78 0.12 62)",
  },
  {
    id: "t6",
    name: "Sofia Méndez",
    initials: "SM",
    role: "Senior brand designer",
    bio: "Type, colour, and identity. Has designed for retail, sport and half a dozen startups.",
    accentColor: "oklch(0.72 0.20 340)",
  },
  {
    id: "t7",
    name: "James Okafor",
    initials: "JO",
    role: "Motion designer",
    bio: "Interaction and motion designer who started in character animation. Now applies those fundamentals to interfaces.",
    accentColor: "oklch(0.72 0.18 28)",
  },
  {
    id: "t8",
    name: "Nina Eriksson",
    initials: "NE",
    role: "Client partner",
    bio: "The person who makes big projects feel easy. Obsessed with clarity, timelines, and making sure clients feel heard.",
    accentColor: "oklch(0.75 0.04 90)",
  },
];

/* DEMO_CONTENT — Fictional testimonials attributed to fictional people at
 * fictional demo companies. Replace every quote before publishing. */
export const TESTIMONIALS: Testimonial[] = [
  {
    id: "tst1",
    quote:
      "The studio didn't just redesign our logo; they restructured how the architectural world perceives sound as a premium commodity. The identity is as quiet and commanding as our product.",
    author: "Alejandro Vos",
    role: "CEO",
    company: "Vellichor",
    studySlug: "vellichor",
  },
  {
    id: "tst2",
    quote:
      "An interface so intuitive it feels telepathic. They turned a complex financial instrument into a consumer-grade experience without sacrificing a single data point.",
    author: "Priya Ramanathan",
    role: "Head of Product",
    company: "Aura",
    studySlug: "aura",
  },
  {
    id: "tst3",
    quote:
      `${SITE_CONFIG.name} understood the ambition before we finished describing it. The launch film didn't just sell the frame. It rewrote how our category talks about speed.`,
    author: "Rafael Okonkwo",
    role: "Creative Director",
    company: "Kinetic",
    studySlug: "kinetic",
  },
];

/* DEMO_CONTENT — Fictional journal posts. Replace before publishing. */
export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "designing-for-trust",
    title: "Designing for trust: the visual signals that convert sceptics",
    excerpt:
      "The most conversion-critical design decisions are the invisible ones. Here is how to audit them systematically before a launch.",
    category: "Strategy",
    readMinutes: 8,
    date: "2026-02-18",
    author: "Adaeze Obi",
    authorInitials: "AO",
    accentColor: "oklch(0.88 0.24 130)",
    featured: true,
  },
  {
    slug: "when-brand-meets-product",
    title: "When brand meets product: building identity into the UI",
    excerpt:
      "Most design teams treat brand and product as separate disciplines. That's a mistake. Here's how to unify them without losing either.",
    category: "Design",
    readMinutes: 6,
    date: "2026-01-28",
    author: "Yuki Tanaka",
    authorInitials: "YT",
    accentColor: "oklch(0.78 0.16 155)",
    featured: false,
  },
  {
    slug: "the-brief-is-never-the-brief",
    title: "The brief is never the brief",
    excerpt:
      "The most expensive mistake in client work is solving the stated problem. The discovery process for finding the real one.",
    category: "Process",
    readMinutes: 7,
    date: "2025-12-05",
    author: "Marcus Webb",
    authorInitials: "MW",
    accentColor: "oklch(0.68 0.22 270)",
    featured: false,
  },
  {
    slug: "building-accessible-animations",
    title: "Animations that work for everyone",
    excerpt:
      "prefers-reduced-motion isn't a fallback. It's a first-class requirement. A practical guide to motion design that passes WCAG and feels intentional.",
    category: "Engineering",
    readMinutes: 9,
    date: "2025-11-18",
    author: "Theo Larsen",
    authorInitials: "TL",
    accentColor: "oklch(0.78 0.12 62)",
    featured: false,
  },
];
