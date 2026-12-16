import type { Metadata } from "next";
import { Playfair_Display, Geist, Geist_Mono } from "next/font/google";
import { CursorGlow } from "@/components/ui/cursor-glow";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SITE } from "@/lib/site";
import { SITE_CONFIG } from "@/lib/site-config";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/*
 * NOTE: The `<Preloader />` component exists in `@/components/ui/preloader`
 * but is intentionally NOT mounted here. A full-screen opaque preloader
 * blocks LCP and cost ~3s of measured performance on mobile Lighthouse
 * audits. Developers who want the preloader experience can import and mount it
 * inside `<Providers>` below, or gate it behind a URL param for marketing
 * landing pages where first-visit polish matters more than perf scores.
 */

/*
 * Font stack — design-system §2.1 allocates Motif Motif:
 *   Display : Playfair Display  (display serif — editorial portfolio home)
 *   Body    : Geist Sans        (shared across all 15 kits)
 *   Mono    : Geist Mono
 *
 * Display font is not preloaded per §2.4 — reduces render-blocking.
 */
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
  preload: false,
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} | ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} | ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} | ${SITE.tagline}`,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
  /**
   * Live-demo deployments are noindex/nofollow so fictional testimonials,
   * metrics, and certification references don't compete with the developer's
   * real site in search results. Production builds get the default robots
   * behaviour above (no override).
   */
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        {/* FOUC prevention — apply theme class before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("motif-theme");if(t==="light")document.documentElement.classList.add("light")}catch(e){}})()`,
          }}
        />
        {/*
          Structured data — Organization schema for the studio. Research v2
          §13. Developers should update every field to match their own entity
          before publishing; the default values reflect the fictional demo
          studio in src/lib/site.ts.
        */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE.name,
              legalName: `${SITE_CONFIG.name} Studio Ltd`,
              url: SITE.url,
              description: SITE.description,
              slogan: SITE.tagline,
              foundingDate: String(SITE.founded),
              sameAs: [
                "https://instagram.com/motif.studio",
                "https://vimeo.com/motif",
                "https://linkedin.com/company/motif",
              ],
            }),
          }}
        />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-md focus:bg-[var(--brand-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--bg-base)] focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          <CursorGlow />
          {children}
          <CookieConsent />
          <AnalyticsScripts gaId={process.env.NEXT_PUBLIC_GA_ID} />
        </Providers>
      </body>
    </html>
  );
}
