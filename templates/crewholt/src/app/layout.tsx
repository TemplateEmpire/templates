import type { Metadata } from "next";
import { Geist, Inter, Nunito } from "next/font/google";
import { CursorGlow } from "@/components/ui/cursor-glow";
import "./globals.css";
import { Providers, ThemeScript } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG } from "@/lib/site";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  weight: ["400", "600", "700"],
  display: "optional",
  adjustFontFallback: true,
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
  adjustFontFallback: true,
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "optional",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: {
    template: `%s · ${SITE_CONFIG.name}`,
    default: `${SITE_CONFIG.name}: ${SITE_CONFIG.tagline}`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
  openGraph: {
    siteName: SITE_CONFIG.name,
    type: "website",
  },
  /** Developer builds get the default robots behaviour (no override). */
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <head>
        <ThemeScript defaultTheme="light" />
      </head>
      <body
        className={`${nunito.variable} ${geistSans.variable} ${inter.variable}`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-(--brand-rose) focus:text-white"
        >
          Skip to main content
        </a>
        <Providers>
          <MarketingTransition>
            <CursorGlow />
            {children}
          </MarketingTransition>
          <CookieConsent />
          <AnalyticsScripts gaId={process.env.NEXT_PUBLIC_GA_ID} />
        </Providers>
      </body>
    </html>
  );
}
