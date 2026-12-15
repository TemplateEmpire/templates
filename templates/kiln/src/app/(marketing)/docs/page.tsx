/* DEMO_CONTENT */
import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/site-config';

export function generateMetadata(): Metadata {
  return {
    title: `Documentation | ${SITE_CONFIG.productName}`,
    description: `Setup, customisation, and release guidance for ${SITE_CONFIG.productName}.`,
  };
}

const sections = [
  {
    title: 'Local Setup',
    body: 'Copy the example environment file, start the demo database, run migrations, seed demo data, then start the Next.js dev server.',
    items: [
      'cp .env.example .env',
      'docker compose -f docker-compose.demo.yml up -d',
      'pnpm install',
      'pnpm db:migrate',
      'pnpm db:seed',
      'pnpm dev',
    ],
  },
  {
    title: 'Customisation',
    body: 'Brand, legal entity, region flags, upload policy, cookie consent copy, and support URLs are in one place.',
    items: [
      'Theme tokens live in src/themes/kiln.css',
      'Product and legal details live in src/lib/site-config.ts',
      'Landing copy is grouped under src/components/landing',
    ],
  },
  {
    title: 'Verification',
    body: 'Run these checks before you ship your own version.',
    items: ['pnpm typecheck', 'pnpm lint', 'pnpm build', 'pnpm audit:prod'],
  },
];

export default function DocumentationPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16 sm:px-12 sm:py-24">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">
          Template documentation
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Set up, customise, and ship the kit.
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          This page mirrors the setup steps in the repository docs. Use it as the in-app starting point, then inspect the API contract separately.
        </p>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {sections.map((section) => (
          <section key={section.title} className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-display text-xl font-semibold text-foreground">{section.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{section.body}</p>
            <ul className="mt-5 space-y-2 text-sm text-foreground/80">
              {section.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  <code className="font-mono text-[0.82rem]">{item}</code>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/api/docs"
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          OpenAPI Spec
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Back to landing
        </Link>
      </div>
    </div>
  );
}
