import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionScript, Providers, ThemeScript } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG } from "@/lib/site-config";
import { VIEWPORT_THEME } from "@/lib/tokens";
import "./globals.css";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// Skip GA when the env var is missing or still set to the .env.example
// placeholder ("G-XXXXXXXXXX"). Stops a developer who copies .env.example
// but forgets to edit it from sending requests with a fake measurement ID.
const RAW_GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const GA_ID = RAW_GA_ID && RAW_GA_ID !== "G-XXXXXXXXXX" ? RAW_GA_ID : undefined;

// Fonts are bundled as local woff2 files (src/app/fonts/), so no network access is needed at build time.
//
// Preload strategy (homepage LCP-critical):
//   - geistSans: NOT preloaded. Body copy paints in the matched fallback.
//   - geistMono: NOT preloaded. Used only on /api-reference, /docs,
//     /dashboard/* (code blocks). Eager preload of 71KB on routes that
//     don't use it pushed mobile homepage LCP past 4s. Lazy load via
//     @font-face on first use is fine because nothing renders mono
//     above the fold on marketing routes.
//   - spaceGrotesk: preloaded by default. The homepage H1 is the LCP element
//     and its fallback swap can otherwise reflow the first viewport.
const geistSans = localFont({
  src: "./fonts/geist-sans.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
  /* Disabling preload: the body text paints in Arial via the matched
     fallback metric immediately at FCP, then swaps to Geist when ready.
     A `<link rel="preload">` was racing ahead of the page chunks on
     mobile and pushing LCP past 4s. Developers can flip this back to
     true if they want the brand font on the very first paint. */
  preload: false,
});

const geistMono = localFont({
  src: "./fonts/geist-mono.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
  preload: false,
});

const spaceGrotesk = localFont({
  src: [
    {
      path: "./fonts/space-grotesk.woff2",
      weight: "300 700",
      style: "normal",
    },
  ],
  variable: "--font-space-grotesk",
  display: "swap",
  /* Headline display font. Preloaded because the homepage H1 IS the
     LCP element on desktop, and font-swap from Arial fallback to
     Space Grotesk re-flows the headline (different advance widths)
     enough to push CLS to 0.27 on wide viewports. With preload, the
     final font is on the critical path and paints from the first
     frame, keeping CLS near zero. The 17 KB woff2 is small enough
     that other pages absorb the cost without measurable regression. */
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  /* metadataBase MUST be set for file-based metadata routes (the root
     `opengraph-image.tsx`, future per-route og/twitter images, the icon
     route) to resolve to absolute URLs. Without it social-share crawlers
     can't fetch the image. SITE_CONFIG.url is the canonical site origin.
     Developers update it during rebrand. */
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    template: `%s | ${SITE_CONFIG.name}`,
    default: SITE_CONFIG.metadata.title,
  },
  description: SITE_CONFIG.metadata.description,
  keywords: [
    "AI writing assistant",
    "content generation",
    "brand voice AI",
    "SaaS writing tool",
    `${SITE_CONFIG.name} AI`,
  ],
  authors: [{ name: `${SITE_CONFIG.name} AI` }],
  openGraph: {
    type: "website",
    url: SITE_CONFIG.url,
    title: SITE_CONFIG.metadata.title,
    description: SITE_CONFIG.metadata.description,
    siteName: SITE_CONFIG.name,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.metadata.title,
    description: SITE_CONFIG.metadata.description,
  },
  /**
   * Demo deployments are noindex/nofollow so fictional testimonials,
   * metrics, and certification references don't compete with the developer's
   * real site in search results. Production builds get the default robots
   * behaviour (no override).
   */
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: VIEWPORT_THEME.dark },
    { media: "(prefers-color-scheme: light)", color: VIEWPORT_THEME.light },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-GB"
      /* `light` is the server-rendered default. ThemeScript replaces it before
         paint when the visitor has a stored preference, so this only decides an
         unprimed first paint. It was `dark`, which is why a static export served
         without a stored preference rendered dark whatever was intended. */
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} light`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        {/* Organization JSON-LD (schema.org): improves how search engines and
            social crawlers attribute the site to its publishing entity. Driven
            entirely by SITE_CONFIG so it rebrands with the rest of the kit.
            `dangerouslySetInnerHTML` of a JSON.stringify'd static object is the
            documented Next.js pattern for structured data. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE_CONFIG.name,
              url: SITE_CONFIG.url,
              logo: new URL("/opengraph-image", SITE_CONFIG.url).toString(),
            }),
          }}
        />
        {/* Analytics is gated on cookie consent when SITE_CONFIG.cookieConsent.enabled
            is true. Without this gating, GA would fire on page load regardless of the
            user's choice, a direct ePrivacy / UK GDPR / EU GDPR violation. */}
        <MotionScript />
        <ThemeScript />
        <AnalyticsScripts gaId={GA_ID} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-md focus:bg-[var(--brand-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-accent-foreground focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          <MarketingTransition>{children}</MarketingTransition>
          {/* Renders ONLY when SITE_CONFIG.cookieConsent.enabled === true */}
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
