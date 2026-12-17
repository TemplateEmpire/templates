/*
 * Server Component shell — uses <RevealOnScroll> for adaptive scroll-triggered
 * entrance animations.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { PricingCards } from "./pricing-cards";

export default function PricingTeaser() {
  return (
    <section
      id="pricing-teaser"
      className="content-section py-24 sm:py-32 px-4 border-t"
      style={{ borderColor: "var(--scrim-white-06)" }}
      aria-labelledby="pricing-heading"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-16">
          <RevealOnScroll variant="fade-up">
            <p
              className="text-sm font-semibold tracking-widest uppercase mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Simple pricing
            </p>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={70}>
            <h2
              id="pricing-heading"
              className="font-display text-(length:--step-4) font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Plans for every team size
            </h2>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={140}>
            <p
              className="mt-4 text-(length:--step-1) max-w-xl mx-auto"
              style={{ color: "var(--text-secondary)" }}
            >
              Start with a free 14-day trial. No credit card required. Upgrade or cancel at any time.
            </p>
          </RevealOnScroll>
        </div>

        {/* Pricing cards with monthly/annual toggle */}
        <RevealOnScroll variant="fade-up" delayMs={200}>
          <PricingCards variant="teaser" />
        </RevealOnScroll>

        {/* Full pricing link */}
        <RevealOnScroll variant="fade-in" delayMs={350} className="text-center mt-10">
          <Link
            href="/pricing/"
            className="inline-flex items-center gap-2 text-sm font-medium hover:gap-3 transition-all"
            style={{ color: "var(--brand-accent-text)" }}
          >
            See full pricing details
            <ArrowRight size={14} />
          </Link>
        </RevealOnScroll>
      </div>
    </section>
  );
}
