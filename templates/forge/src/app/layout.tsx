import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Providers } from "@/components/providers";
import { MarketingTransition } from "@/lib/animations/marketing-transition";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { SITE_CONFIG } from "@/lib/site-config";
import { SURFACE } from "@/lib/tokens";
import { IS_DEMO } from "@/lib/demo";
import "./globals.css";

const geistSans = localFont({
  src: "../../public/fonts/geist-latin-variable.woff2",
  variable: "--font-geist-sans",
  display: "swap",
  weight: "100 900",
});

const jetbrainsMono = localFont({
  src: "../../public/fonts/jetbrains-mono-latin-variable.woff2",
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: "100 800",
});

export const metadata: Metadata = {
  /* Absolute base URL for `openGraph.images` + `twitter.images` etc.
     Without this, Next.js resolves the generated `opengraph-image` asset
     against `http://localhost:3000/...` and bakes that into the exported
     HTML — social previews would render localhost links in production.
     Drives off `SITE_CONFIG.url`, so rebrand flows through one edit. */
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
    url: SITE_CONFIG.url,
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
  themeColor: [
    // Warm-ink near-black matching globals.css --p-ink-1000 (oklch 0.065 0.003 15).
    // Keep in sync with the --background token when rebranding.
    { media: "(prefers-color-scheme: dark)", color: SURFACE.deep },
    { media: "(prefers-color-scheme: light)", color: SURFACE.lightDeep },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${jetbrainsMono.variable}`}>
      <head>
        {/* Prevent flash of wrong theme */}
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){var r=document.documentElement,d=r.classList,t='dark';d.remove('dark','light');try{var s=localStorage.getItem('te-theme');if(s==='light')t='light'}catch(e){}if(t==='light')d.add('light');else d.add('dark');var m=document.querySelector('meta[name="theme-color"][data-te-theme-color]');if(!m){m=document.createElement('meta');m.name='theme-color';m.dataset.teThemeColor='true';document.head.appendChild(m)}m.content=t==='light'?'${SURFACE.lightDeep}':'${SURFACE.deep}'})();`,
          }}
        />
      </head>
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-md focus:bg-[var(--brand-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--bg-deep)] focus:shadow-lg"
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
