'use client';

/* DEMO_CONTENT
 * Final CTA banner for Rift Gaming/Esports kit. Replace headline,
 * sub-copy, and button labels before publishing. The Discord link
 * pulls from SITE_CONFIG.social.discord — developers swap it there.
 *
 * Animation: outer container uses <RevealOnScroll> for adaptive
 * scroll-triggered entry (desktop = Motion whileInView, mobile = CSS).
 * Inner stagger keeps the existing CSS `.animate-fade-up` utilities
 * with `animationDelay` — these run on mount and are visually masked by
 * the outer reveal on desktop. Server-renderable.
 */
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SITE_CONFIG, getRenderableUrl } from "@/lib/site-config";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export function Cta() {
  const discordUrl = getRenderableUrl(SITE_CONFIG.social.discord);

  return (
    <section className="page-section relative px-6" style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}>
      <div className="mx-auto max-w-5xl">
        <RevealOnScroll
          variant="fade-up"
          className="relative overflow-hidden rounded-3xl border border-(--brand-accent)/30 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) px-8 py-16 text-center md:px-16 md:py-20"
        >
          {/* Indigo backdrop glow — concentrated bloom, broadcast-stage feel */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--brand-accent) opacity-[0.18] blur-[120px]"
            aria-hidden="true"
          />

          {/* Corner scan-line accents */}
          <div
            className="pointer-events-none absolute top-0 left-0 h-px w-32 bg-gradient-to-r from-(--brand-accent)/60 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-0 left-0 h-32 w-px bg-gradient-to-b from-(--brand-accent)/60 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-0 right-0 h-px w-32 bg-gradient-to-l from-(--brand-accent)/60 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-0 right-0 h-32 w-px bg-gradient-to-t from-(--brand-accent)/60 to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col items-center">
            <p
              className="animate-fade-up mb-5 font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-(--brand-accent-text)"
              style={{ animationDelay: "100ms" }}
            >
              Ready when you are
            </p>

            <h2
              className="animate-fade-up mb-6 font-display font-semibold uppercase tracking-tight text-(--text-primary)"
              style={{ fontSize: "clamp(2.25rem, 4vw + 0.5rem, 4rem)", lineHeight: "1", animationDelay: "180ms" }}
            >
              Run your{" "}
              <span style={{ color: "var(--brand-accent)" }} className="italic">tournament.</span>
            </h2>

            <p
              className="animate-fade-up mb-10 max-w-xl text-(--text-secondary) leading-relaxed md:text-lg"
              style={{ animationDelay: "260ms" }}
            >
              Join 500,000+ players running brackets, leagues, and championships on {SITE_CONFIG.name}.
              Free forever for community organisers. No credit card required.
            </p>

            <div
              className="animate-fade-up flex flex-wrap items-center justify-center gap-4"
              style={{ animationDelay: "340ms" }}
            >
              <Link
                href="/register/"
                className="inline-flex items-center gap-2 rounded-xl bg-(--brand-accent) px-7 py-3 font-display text-sm font-semibold uppercase tracking-[0.16em] text-(--bg-deep) shadow-[0_0_30px_var(--brand-glow)] transition-opacity hover:opacity-90"
              >
                Start free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {discordUrl && (
                <a
                  href={discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-(--brand-accent)/30 px-7 py-3 font-display text-sm font-semibold uppercase tracking-[0.16em] text-(--text-primary) transition-colors hover:bg-(--brand-accent)/10"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Join Discord
                </a>
              )}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
