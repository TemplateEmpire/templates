import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { headers } from 'next/headers';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { ThemeScript } from '@/components/layout/theme-script';
import { CookieConsent } from '@/components/ui/cookie-consent';
import { SITE_CONFIG } from '@/lib/site-config';
import './globals.css';

/** Demo mode keeps the site out of search engines. See .env.example. */
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
const inter = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
});

const lora = localFont({
  src: './fonts/lora-latin-wght-normal.woff2',
  variable: '--font-lora',
  weight: '400 700',
  display: 'swap',
});
export const metadata: Metadata = {
  title: SITE_CONFIG.productTagline
    ? `${SITE_CONFIG.productName} | ${SITE_CONFIG.productTagline}`
    : SITE_CONFIG.productName,
  description:
    'Blog/CMS starter with auth scaffolding, UK / EU / US compliance, CMS admin, public article reader, dark mode, and Inkwell editorial design tokens on Next.js + PostgreSQL.',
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
    <html lang="en" className={`${inter.variable} ${lora.variable}`} data-scroll-behavior="smooth" data-preset="inkwell" suppressHydrationWarning>
      <head>
        <ThemeScript nonce={nonce} />
      </head>
      <body
        className="font-sans antialiased"
      >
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
