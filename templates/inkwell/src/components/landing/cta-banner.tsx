/* DEMO_CONTENT — content lives in `src/lib/marketing-content.ts`.
 * Layout / JSX changes happen here by default and propagate to SaaS Starter–Marketplace
 * by file copy. Per-family heading, paragraph, and CTA buttons live in
 * `marketing-content.ts` per template. */
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  CTA_BANNER_BUTTONS,
  CTA_BANNER_HEADING,
  CTA_BANNER_PARAGRAPH,
} from '@/lib/marketing-content';

export function CtaBanner() {
  const showRegister = SITE_CONFIG.auth.allowSelfRegistration;
  const buttons = CTA_BANNER_BUTTONS.filter(
    (b) => !b.requiresSelfRegistration || showRegister,
  );

  return (
    <section className="px-6 py-16 sm:px-12 sm:py-24">
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-8 text-center sm:p-12">
        <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
          {CTA_BANNER_HEADING}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          {CTA_BANNER_PARAGRAPH}
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {buttons.map((b) => (
            <Button
              key={b.label}
              asChild
              variant={b.variant ?? 'default'}
              size="lg"
              className="text-base"
            >
              <Link href={b.href}>{b.label}</Link>
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
