/* Server Component — composes only Server-safe markup and the imported
   `<RevealOnScroll>` client boundary. Keeping this a Server Component avoids
   shipping the `TESTIMONIALS` array and map() loop to the client. The
   `<RevealOnScroll>` wrapper carries its own `"use client"` directive so the
   client-side animation work crosses the boundary correctly. */

import { Avatar } from "@/components/ui/avatar";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* DEMO_CONTENT: these testimonials are invented. Replace them with real,
 * consented quotes before you publish. */

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We shut down four pieces of software the week we turned on the platform. The dispatchers didn't even ask for the old ones back.",
    name: "Mateo Silva",
    role: "VP Ops · Iron Route Logistics · 1,200 vehicles",
    initials: "MS",
  },
  {
    quote:
      "The routing engine pays for itself in 90 days. I went back to finance with receipts, not a vibes deck.",
    name: "Aisha Khan",
    role: "CFO · Summit Cargo Co. · 650 vehicles",
    initials: "AK",
  },
  {
    quote:
      "My drivers actually open the app. That was never true with the last three we tried.",
    name: "Dmitri Ivanov",
    role: "Head of Fleet · HighGear Haulers · 480 vehicles",
    initials: "DI",
  },
];

export function SocialProof() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <RevealOnScroll variant="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            Proof
          </p>
          <h2
            id="testimonials-heading"
            className="font-bold leading-[1.05] tracking-[-0.025em] text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-3xl)", fontFamily: "var(--font-display)" }}
          >
            Operators, not{" "}
            <em className="not-italic text-[var(--accent-text)]">reviewers</em>.
          </h2>
          <p className="mt-4 text-sm text-[var(--text-secondary)]">
            Sample testimonials. These people and companies are invented.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <RevealOnScroll
              key={t.name}
              variant="fade-up"
              delayMs={100 + i * 100}
            >
              <blockquote
                className="flex h-full flex-col gap-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8"
              >
                <p
                  className="relative text-base leading-relaxed text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  <span
                    aria-hidden="true"
                    className="mb-1 block h-6 font-serif text-5xl leading-none text-[var(--accent-text)]"
                  >
                    &ldquo;
                  </span>
                  {t.quote}
                </p>
                <footer className="mt-auto flex items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
                  <Avatar>{t.initials}</Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {t.name}
                    </p>
                    <p className="truncate text-xs text-[var(--text-tertiary)]">
                      {t.role}
                    </p>
                  </div>
                </footer>
              </blockquote>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
