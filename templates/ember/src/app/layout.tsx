import type { Metadata, Viewport } from "next";
import { Geist, Hanken_Grotesk } from "next/font/google";
import { Providers, ThemeScript } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "optional",
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "optional",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    template: `%s | ${SITE_CONFIG.name}`,
    default: `${SITE_CONFIG.name} | Email, Automation & Attribution Platform`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    "marketing automation platform",
    "email marketing software",
    "marketing attribution",
    "audience segmentation",
    "A/B testing email",
    "campaign deliverability",
    `${SITE_CONFIG.name}`,
  ],
  authors: [{ name: `${SITE_CONFIG.name} Technologies` }],
  // No root-level `alternates.canonical`: a single value set here cascades to
  // EVERY route, making /pricing, /features, /docs … all look like duplicates
  // of "/" (search engines de-index them / consolidate signals onto the home
  // page). Pages self-canonicalise to their own URL by default; add a
  // per-route `alternates.canonical` in a route's own metadata where needed.
  openGraph: {
    type: "website",
    url: SITE_CONFIG.url,
    title: `${SITE_CONFIG.name} | One Marketing Console`,
    description: SITE_CONFIG.description,
    siteName: `${SITE_CONFIG.name}`,
    locale: "en_GB",
    // og:image is auto-injected by the app-root opengraph-image.tsx file
    // convention — do NOT add an `images` array here or it doubles up.
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} | One Marketing Console`,
    description: "Email, automation and attribution in one console. A/B every send and prove the revenue.",
    // twitter image inherits from opengraph-image.tsx automatically.
  },
  /**
   * Demo deployments are noindex/nofollow so fictional testimonials,
   * metrics, and certification references don't compete with the developer's
   * real site in search results. Production builds get the default robots
   * behaviour (no override).
   */
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
};

/**
 * Organization + WebSite JSON-LD, SSR'd into the document head. Built from
 * SITE_CONFIG so a rebrand stays single-edit. `sameAs` derives from
 * SITE_CONFIG.social and degrades to an empty array while the social links
 * are still the "/#" placeholders — no invented profiles. No aggregateRating
 * is emitted (the kit ships only fictional demo testimonials; a fabricated
 * rating is a deceptive-advertising risk).
 */
const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_CONFIG.name,
  url: SITE_CONFIG.url,
  logo: `${SITE_CONFIG.url}/opengraph-image`,
  description: SITE_CONFIG.description,
  sameAs: Object.values(SITE_CONFIG.social).filter((u) => /^https?:\/\//.test(u)),
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_CONFIG.name,
  url: SITE_CONFIG.url,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0e0606" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      /* Theme background is painted on `html, body` via globals.css
         (more reliable than relying on Tailwind's bg utility on the
         html element across SSR + JIT extraction). */
      className={`${geistSans.variable} ${hankenGrotesk.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        {/* Structured data — static, kit-controlled JSON (no user input), so
            JSON.stringify into a script tag is the standard, safe Next.js
            pattern for SSR'd JSON-LD. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body className="antialiased bg-(--bg) text-(--fg)">
        {/* Film-grain noise overlay disabled (2026-05-02): the
            position:fixed div at z-50 with mix-blend-mode color-dodge
            was producing a 1-3px dark band at the very top of the
            viewport in dark mode where the blend interacted with the
            navbar's edge. The kit looks fine without it; preserve the
            class definition in globals.css for kits that want to
            re-enable. */}

        <Providers>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-(--primary) focus:text-(--primary-fg) focus:font-medium focus:shadow-lg"
          >
            Skip to main content
          </a>
          <MarketingTransition>{children}</MarketingTransition>
          <CookieConsent />
          <AnalyticsScripts gaId={process.env.NEXT_PUBLIC_GA_ID} />
        </Providers>
      </body>
    </html>
  );
}
