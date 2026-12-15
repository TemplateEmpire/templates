/* DEMO_CONTENT */
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SITE_CONFIG } from '@/lib/site-config';

export function CtaBanner() {
  const showRegister = SITE_CONFIG.auth.allowSelfRegistration;
  return (
    <section className="bg-sidebar px-6 py-16 text-sidebar-foreground sm:px-12 sm:py-24">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Launch from a working SaaS, not a blank repo.
          </h2>
          <p className="mt-3 max-w-xl text-sidebar-foreground/75">
            Auth, billing, analytics, audit logging, API keys, email templates, and demo data are already wired.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          {showRegister && (
            <Button asChild size="lg" className="text-base">
              <Link href="/register">Start Building</Link>
            </Button>
          )}
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-sidebar-foreground/20 bg-sidebar-foreground text-base text-sidebar hover:bg-sidebar-foreground/90 hover:text-sidebar"
          >
            <Link href="/docs">View Documentation</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
