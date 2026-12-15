/* Mise — Lora display + Geist body/mono. Replace in this file and globals.css if rebranding. */
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import { Providers, ThemeScript } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";
import "./globals.css";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

/* Display font — Lora is an elegant editorial serif with artisanal warmth,
   giving the kit a menu-card character. preload: false keeps it off the
   critical path for LCP; mobile falls back to system-ui via globals.css. */
const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    template: `%s | ${SITE_CONFIG.name}`,
    default: SITE_CONFIG.metadata.title,
  },
  description: SITE_CONFIG.metadata.description,
  keywords: [...SITE_CONFIG.metadata.keywords],
  authors: [{ name: SITE_CONFIG.name }],
  openGraph: {
    type: "website",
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
  // Drives the mobile address-bar tint. Sourced from BRAND.surface so a
  // single rebrand edit cascades to mobile chrome.
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: BRAND.surface.bg },
    { media: "(prefers-color-scheme: light)", color: BRAND.surface.bgLight },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${lora.variable} dark`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <ThemeScript />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-md focus:bg-[var(--brand-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--bg-deep)] focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          <MarketingTransition>{children}</MarketingTransition>
          {/* Loads gtag.js only when NEXT_PUBLIC_GA_ID is set AND analytics
              consent has been granted via the cookie banner. SSR-safe;
              dead-code-eliminates when the env var is empty. */}
          <AnalyticsScripts gaId={process.env.NEXT_PUBLIC_GA_ID} />
          {/* Renders ONLY when SITE_CONFIG.cookieConsent.enabled === true */}
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
