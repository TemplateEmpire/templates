import { ThemeToggle } from '@/components/layout/theme-toggle';
import { SITE_CONFIG } from '@/lib/site-config';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
      {/* Theme toggle — top-right corner */}
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <main id="main-content" tabIndex={-1} className="w-full max-w-md" aria-label="Authentication">
        {/* Brand */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-foreground">{SITE_CONFIG.productName}</h1>
          {SITE_CONFIG.productTagline ? (
            <p className="mt-1 text-sm text-muted-foreground">{SITE_CONFIG.productTagline}</p>
          ) : null}
        </div>
        {children}
      </main>
    </div>
  );
}
