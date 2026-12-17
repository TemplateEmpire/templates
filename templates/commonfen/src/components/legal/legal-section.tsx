import type { ReactNode } from 'react';

// Shared layout for Privacy Policy and Terms of Service. Keeps both pages in
// visual sync and gives each section a numbered accent badge, display-font
// heading, and explicit body spacing — no reliance on prose plugin.

interface LegalSectionProps {
  id: string;
  number: number | string;
  title: string;
  children: ReactNode;
}

export function LegalSection({ id, number, title, children }: LegalSectionProps) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-border/50 pt-10 first:border-t-0 first:pt-0"
    >
      <div className="flex items-start gap-5">
        <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LegalList({ children }: { children: ReactNode }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-accent/60">{children}</ul>
  );
}

export function LegalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
    >
      {children}
    </a>
  );
}
