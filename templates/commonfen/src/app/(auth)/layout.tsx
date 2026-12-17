import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { SITE_CONFIG } from '@/lib/site-config';

// A short introduction on the left and the form on the right. On phones the
// introduction becomes a single row at the top.

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="relative grid min-h-screen lg:grid-cols-[5fr_6fr]">
        {/* Editorial panel — left. bg-muted gives a subtle ~4% surface delta
            from the form panel's bg-background, so the split reads as two
            distinct surfaces in both light and dark themes — instead of one
            big monochrome canvas with a hairline divider. */}
        <aside className="relative hidden overflow-hidden bg-muted/50 border-r border-border/50 lg:block">
          {/* Subtle accent glow — same "nature distilled" treatment as the landing hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                'radial-gradient(ellipse 90% 70% at 30% 20%, var(--color-accent, oklch(0.74 0.16 65)), transparent 65%)',
              opacity: 0.08,
            }}
          />
          <div className="flex h-full flex-col p-12">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-display text-xl text-foreground"
            >
              {SITE_CONFIG.productName}
            </Link>

            {/* Editorial pitch — anchored upper-third for natural eye-line */}
            <div className="mt-16 max-w-md sm:mt-24">
              <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                Your community
              </span>
              <p className="mt-3 font-display text-3xl leading-tight tracking-tight text-foreground">
                A quiet place to talk with people you know.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  Newest posts first. No algorithm.
                </li>
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  Share with everyone, or only your followers.
                </li>
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  Block and report, with admins who can act.
                </li>
              </ul>
            </div>

            {/* Member-wall mini-preview to fill the lower half with content,
                not whitespace. Subtle, decorative — not a feature claim. */}
            <div className="mt-12 hidden max-w-md xl:block" aria-hidden="true">
              <div className="space-y-2">
                {[
                  { name: 'Maya', tag: 'thread', text: 'finally found the photo channel I\'ve been looking for' },
                  { name: 'Priya', tag: 'reply', text: 'commenting on @Aliyah\'s setup post' },
                  { name: 'Kenji', tag: 'joined', text: 'joined #side-projects · 11m ago' },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 px-4 py-2.5 text-xs text-muted-foreground"
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-accent/15 text-[11px] font-semibold text-accent">
                      {row.name[0]}
                    </span>
                    <span className="font-medium text-foreground/80">{row.name}</span>
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-accent">
                      {row.tag}
                    </span>
                    <span className="truncate">{row.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-auto pt-12 text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} {SITE_CONFIG.productName}. All rights reserved.
            </p>
          </div>
        </aside>

        {/* Form panel — right (full width on mobile) */}
        <main id="main-content" tabIndex={-1} className="relative flex min-h-screen flex-col px-6 py-8 sm:px-12 sm:py-10"
          aria-label="Authentication"
        >
          {/* Mobile brand row + theme toggle */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="font-display text-lg text-foreground lg:hidden"
            >
              {SITE_CONFIG.productName}
            </Link>
            <span className="hidden lg:block" aria-hidden="true" />
            <ThemeToggle />
          </div>

          {/* Form column — anchored upper-third (not vertical-centred) so the
              eye lands on the form rather than empty space above it. */}
          <div className="flex flex-1 items-start justify-center pt-16 sm:pt-24">
            <div className="w-full max-w-sm">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
