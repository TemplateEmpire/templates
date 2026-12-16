import type { Metadata, Viewport } from "next";
import { DM_Sans, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Providers, ThemeScript } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG } from "@/config/site";

import "./globals.css";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/*
 * ── Fonts ──────────────────────────────────────────────────────────
 *  Plus Jakarta Sans → display / headlines (weight 800, tight tracking)
 *  DM Sans           → secondary headings (clean, geometric, trustworthy)
 *  Inter              → body + numeric data (tabular-nums via .num utility)
 *
 *  To change fonts, swap the imports and variable names here.
 *  The CSS vars are bound in globals.css → @theme block.
 */
const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
  weight: ["400", "600", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "optional",
  adjustFontFallback: true,
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    template: `%s | ${SITE_CONFIG.name}`,
    default: `${SITE_CONFIG.name}: B2B Spend Management`,
  },
  description: SITE_CONFIG.description,
  metadataBase: SITE_CONFIG.url.startsWith("http") ? new URL(SITE_CONFIG.url) : new URL("https://localhost:3000"),
  openGraph: {
    siteName: SITE_CONFIG.name,
    /* `images` intentionally omitted — Next picks up the auto-generated
       /opengraph-image (built from src/app/opengraph-image.tsx) when no
       static path is pinned. Developers who prefer a hand-designed PNG can
       drop `public/og-image.png` and uncomment:
       images: [SITE_CONFIG.og.image], */
  },
  twitter: {
    card: SITE_CONFIG.og.twitterCard,
  },
  /**
   * Live-demo deployments are noindex/nofollow so fictional testimonials,
   * metrics, and certification references don't compete with the developer's
   * real site in search results. Production builds get the default robots
   * behaviour (no override).
   */
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  /* HTML meta themeColor must be a plain hex string — CSS vars not allowed here.
     Values mirror globals.css: dark --background oklch(0.120 0.010 235) ≈ #0a0d14,
     light --background oklch(0.98 0.006 235) ≈ #f8faff.
     Update when changing the background tokens in globals.css. */
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8faff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0d14" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <ThemeScript defaultTheme="dark" />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${dmSans.variable} ${inter.variable} antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none"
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
