import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Providers } from "@/components/providers";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/*
 * ── Fonts ──────────────────────────────────────────────────────────
 *  DM Sans    → headings / display (soft rounded terminals, approachable healthcare feel)
 *  Geist Sans → body + numeric data (clean, legible at small sizes)
 *  Geist Mono → code / tabular data
 *
 *  To change fonts, swap the imports and variable names here.
 *  The CSS vars are bound in globals.css → @theme block.
 */
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "optional",
  adjustFontFallback: true,
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: { template: `%s | ${SITE_CONFIG.name}`, default: `${SITE_CONFIG.name} | Modern Telehealth Platform` },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
  openGraph: {
    siteName: SITE_CONFIG.name,
    /* `images` intentionally omitted — Next.js' file-system convention
       picks up `src/app/opengraph-image.tsx` automatically. Hard-coding
       a path here would override the generated image. Developers who want
       a hand-designed preview can delete opengraph-image.tsx and add
       this back pointing at their static asset. */
  },
  twitter: {
    card: SITE_CONFIG.og.twitterCard,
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1628" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body
        className={`${dmSans.variable} ${GeistSans.variable} ${GeistMono.variable} antialiased`}
      >
        <Providers defaultTheme="dark">
          <LenisProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:font-medium focus:shadow-lg"
            >
              Skip to main content
            </a>
            <MarketingTransition>
              {children}
            </MarketingTransition>
            <CookieConsent />
            <AnalyticsScripts gaId={process.env.NEXT_PUBLIC_GA_ID} />
          </LenisProvider>
        </Providers>
      </body>
    </html>
  );
}
