import type { Metadata } from "next";
import { Urbanist, Inter } from "next/font/google";
import { CursorGlow } from "@/components/ui/cursor-glow";
import "./globals.css";
import { SITE_CONFIG } from "@/lib/site";
import Providers from "@/components/providers";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
  weight: ["400", "600", "700"],
  display: "optional",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.name} | ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_CONFIG.url,
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    siteName: SITE_CONFIG.name,
    /* `images` intentionally omitted — the file-based route at
       `src/app/opengraph-image.tsx` generates the og:image at build
       time and Next.js auto-wires it into the OG/Twitter tags. Pinning
       `images` here to a static path overrides that route. */
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    creator: SITE_CONFIG.twitter,
    /* `images` omitted for the same reason as openGraph.images above. */
  },
  robots: {
    index: true,
    follow: true,
  },
  /** Production builds get the default robots behaviour (no override). */
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${urbanist.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Inline theme script — runs sync before first paint, prevents FOUC */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const t = localStorage.getItem('theme') || 'dark';
                document.documentElement.classList.toggle('light', t === 'light');
              } catch(e) {}
            `,
          }}
        />
      </head>
      <body>
        {/* Skip-to-main for keyboard / screen reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
          style={{ background: "var(--brand-accent)", color: "var(--bg-deep)" }}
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
