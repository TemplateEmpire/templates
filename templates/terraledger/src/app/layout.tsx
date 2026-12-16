import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Providers, ThemeScript } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { ClientOnlyShell } from "@/components/layout/client-only-shell";
import { StructuredData } from "@/components/seo/structured-data";

import { SITE_CONFIG } from "@/config/site";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/*
 * ── Fonts ──────────────────────────────────────────────────────────
 *  Body:    Geist Sans (variable, from `geist` package — self-hosted)
 *  Mono:    Geist Mono (variable, from `geist` package — self-hosted)
 *  Display: Instrument Serif (from `@fontsource/instrument-serif` —
 *           self-hosted, ships the woff2 files inside node_modules).
 *
 *  All three fonts are self-hosted so `pnpm build` needs no outbound
 *  network access. `@fontsource/instrument-serif` registers the family
 *  under its real name "Instrument Serif"; globals.css references it
 *  directly via `--font-display: "Instrument Serif", ...` (no Next.js
 *  font-object wrapper variable is needed for the fontsource packages).
 */

export const metadata: Metadata = {
  title: {
    template: `%s | ${SITE_CONFIG.name}`,
    default: `${SITE_CONFIG.name} | ${SITE_CONFIG.tagline}`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
  // Root canonical = home page. Per-page metadata SHOULD override this
  // via `alternates.canonical: "/path/"` (Next.js does NOT deep-merge
  // `alternates` from parent to child — child either inherits the whole
  // parent block or replaces it). Pages that ship a `metadata` export
  // currently set their own canonical explicitly.
  alternates: {
    canonical: "/",
  },
  openGraph: {
    siteName: SITE_CONFIG.name,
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
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2faf7" },
    { media: "(prefers-color-scheme: dark)", color: "#050d0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript defaultTheme="light" />
        <StructuredData />
      </head>
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          <MarketingTransition>{children}</MarketingTransition>
          <ClientOnlyShell gaId={process.env.NEXT_PUBLIC_GA_ID} />
        </Providers>
      </body>
    </html>
  );
}