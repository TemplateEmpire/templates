import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SERVICES, TESTIMONIALS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Three disciplines: brand, digital, motion. Delivered by one team.",
  alternates: { canonical: "/services/" },
};

export default function ServicesPage() {
  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        {/* Header */}
        <div className="mx-auto max-w-7xl px-5 md:px-8 mb-20 text-center md:text-left">
          <span
            className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
            style={{ letterSpacing: "var(--tracking-label)" }}
          >
            Services
          </span>
          <h1
            className="mt-3 font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] max-w-2xl"
            style={{
              fontSize: "var(--fs-4xl)",
              lineHeight: 0.95,
              letterSpacing: "var(--tracking-display)",
            }}
          >
            Three disciplines. One team.
          </h1>
          <p className="mt-5 text-[var(--text-secondary)] text-[length:var(--fs-lg)] max-w-lg mx-auto md:mx-0">
            Brand, digital, motion. Strategy through delivery. No handoffs, no middle-layer.
          </p>
        </div>

        {/* Services grid */}
        <section aria-labelledby="services-list-heading" className="mx-auto max-w-7xl px-5 md:px-8 mb-24">
          <h2 id="services-list-heading" className="sr-only">
            All services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.id}/`}
                className="group bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-7 hover:border-[var(--border-default)] hover:bg-[var(--bg-elevated)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] flex flex-col"
                aria-label={`${service.title}: read more`}
              >
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-4">
                    <span
                      className="h-9 w-9 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                      style={{
                        backgroundColor: "var(--accent-subtle)",
                        color: "var(--accent-text)",
                        fontFamily: "var(--font-display)",
                      }}
                      aria-hidden="true"
                    >
                      {service.number}
                    </span>
                    <h3 className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-md)]">
                      {service.title}
                    </h3>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-[var(--text-tertiary)] group-hover:text-[var(--accent)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>

                <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed mb-6">
                  {service.description}
                </p>

                <ul
                  className="flex flex-col gap-1.5 mt-auto"
                  aria-label={`${service.title} deliverables`}
                >
                  {service.deliverables.map((d) => (
                    <li
                      key={d}
                      className="flex items-center gap-2 text-[var(--text-tertiary)] text-[length:var(--fs-sm)]"
                    >
                      <span
                        className="h-1 w-1 rounded-full shrink-0"
                        style={{ backgroundColor: "var(--accent)" }}
                        aria-hidden="true"
                      />
                      {d}
                    </li>
                  ))}
                </ul>
              </Link>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section
          className="bg-[var(--bg-deep)] py-20"
          aria-labelledby="testimonials-heading"
        >
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <h2
              id="testimonials-heading"
              className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-3xl)] mb-12"
              style={{ letterSpacing: "-0.03em" }}
            >
              What clients say
            </h2>
            <p className="mb-6 text-[var(--text-tertiary)] text-[length:var(--fs-sm)]">Sample testimonials. These people and companies are invented.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-7 flex flex-col gap-5"
                >
                  <p className="text-[var(--text-primary)] text-[length:var(--fs-md)] leading-relaxed flex-1">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="flex items-center gap-3">
                    <div
                      className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold text-[var(--accent-foreground)] shrink-0"
                      style={{ backgroundColor: "var(--accent)" }}
                      aria-hidden="true"
                    >
                      {t.author.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-[var(--text-primary)] text-[length:var(--fs-sm)] font-semibold">
                        {t.author}
                      </p>
                      <p className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)]">
                        {t.role}, {t.company}
                      </p>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
