import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Inter, Fira_Code, Lexend } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { ThemeScript } from '@/components/layout/theme-script';
import { CookieConsent } from '@/components/ui/cookie-consent';
import { SITE_CONFIG } from '@/lib/site-config';
import { IS_DEMO } from '@/lib/demo-mode';
import './globals.css';

const META_DESCRIPTION =
  'Production-grade admin dashboard for compliance-driven teams. Auth scaffolding, audit logging, RBAC primitives, and UK / EU / US compliance pages on Next.js + PostgreSQL. Ready for SOC 2 / ISO 27001 / GDPR work.';
const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const firaCode = Fira_Code({
  variable: '--font-fira-code',
  subsets: ['latin'],
});

const lexend = Lexend({
  variable: '--font-lexend',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: SITE_CONFIG.productTagline
    ? `${SITE_CONFIG.productName} | ${SITE_CONFIG.productTagline}`
    : SITE_CONFIG.productName,
  description: META_DESCRIPTION,
  /**
   * Demo deployments are noindex/nofollow so fictional testimonials,
   * metrics, and certification references don't compete with the developer's
   * real site in search results. Production builds get the default robots
   * behaviour (no override).
   */
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestHeaders = await headers();
  const nonce = requestHeaders.get('x-nonce') ?? undefined;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-preset="nexus"
      className={`${inter.variable} ${firaCode.variable} ${lexend.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript nonce={nonce} />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg"
        >
          Skip to content
        </a>
        <ThemeProvider>
          {children}
          <CookieConsent />
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
