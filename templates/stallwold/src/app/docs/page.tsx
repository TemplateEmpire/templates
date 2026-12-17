import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/site-config';

const docs = [
  {
    title: 'Install',
    body: 'Start with INSTALLATION.md in the project root for local database, migrations, seed data, and first login.',
  },
  {
    title: 'Customise',
    body: 'Use CUSTOMIZATION.md for branding, legal entity fields, email setup, route links, upload storage, and launch checks.',
  },
  {
    title: 'Deploy',
    body: 'Use DEPLOYMENT.md when moving from local demo mode to a hosted production environment.',
  },
];

export default function DocsPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-24 text-foreground">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Developer documentation
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-normal sm:text-5xl">
          {SITE_CONFIG.brandName} setup guide
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          The developer docs ship as Markdown files in the project root so they stay close
          to the code you customise. Keep this page as a public handoff point or
          replace it with your product documentation.
        </p>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {docs.map((item) => (
            <section
              key={item.title}
              className="rounded-lg border border-border bg-card p-6 text-card-foreground"
            >
              <h2 className="text-xl font-semibold">{item.title}</h2>
              <p className="mt-3 leading-7 text-muted-foreground">{item.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/api/docs"
            className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open API reference
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-md border border-border px-5 text-sm font-semibold transition-colors hover:bg-muted"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
