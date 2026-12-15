import { ThemeToggle } from '@/components/layout/theme-toggle';
import { SITE_CONFIG } from '@/lib/site-config';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(360px,520px)]">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <aside className="hidden border-r border-border bg-muted/25 px-12 py-16 lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight text-foreground">
            {SITE_CONFIG.productName}
          </p>
          {SITE_CONFIG.productTagline ? (
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              {SITE_CONFIG.productTagline}
            </p>
          ) : null}
        </div>
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Secure workspace
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">
            Sign in to your workspace.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
            Auth, billing, account recovery, OAuth, and session rotation are available in one secure
            account experience.
          </p>
        </div>
      </aside>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex min-h-screen w-full items-center px-6 py-16 sm:px-10 lg:px-14"
        aria-label="Authentication"
      >
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <p className="font-display text-xl font-semibold tracking-tight text-foreground">
              {SITE_CONFIG.productName}
            </p>
            {SITE_CONFIG.productTagline ? (
              <p className="mt-1 text-sm text-muted-foreground">{SITE_CONFIG.productTagline}</p>
            ) : null}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
