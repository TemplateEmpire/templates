import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Chakra_Petch } from "next/font/google";
import { Providers, ThemeScript } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG, IS_DEMO } from "@/config/site";
import "./globals.css";

/*
 * ── Fonts ───────────────────────────────────────────────────────────
 *  To change fonts, swap the imports and variable names here.
 *  The CSS vars --font-geist-sans / --font-geist-mono / --font-chakra-petch
 *  are bound in globals.css → @theme block → --font-sans / --font-mono / --font-display.
 *  Chakra Petch is used for headlines only; body stays Geist Sans and code/data stays Geist Mono.
 */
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

const chakraPetch = Chakra_Petch({
  variable: "--font-chakra-petch",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  /* Display font — only used for headlines. Skip the `<link rel="preload">`
     so pages that never use `.font-display` / `--font-display` don't pay the
     preload cost (per design-system.md §2.4). */
  preload: false,
});

export const metadata: Metadata = {
  title: {
    template: `%s | ${SITE_CONFIG.name}`,
    default: `${SITE_CONFIG.name} | Enterprise Cybersecurity Platform`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
  openGraph: {
    siteName: SITE_CONFIG.name,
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

/* themeColor must be a hex literal — CSS custom properties are not supported in
   browser chrome coloring. Light value mirrors --p-cool-50; dark mirrors --p-ink-950.
   Update both values if you change the root background in globals.css. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f5" },
    { media: "(prefers-color-scheme: dark)", color: "#080b12" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} ${chakraPetch.variable} antialiased`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-md focus:bg-[var(--brand-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--primary-foreground)] focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          <MarketingTransition>{children}</MarketingTransition>
          <CookieConsent />
          <AnalyticsScripts gaId={process.env.NEXT_PUBLIC_GA_ID} />
        </Providers>
      </body>
    </html>
  );
}

