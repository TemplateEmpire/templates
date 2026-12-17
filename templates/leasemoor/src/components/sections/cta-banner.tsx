/*
 * Server Component shell — uses <RevealOnScroll> for adaptive scroll-triggered
 * entrance animations. `<ShinyText>` is a pure CSS shimmer so it composes
 * cleanly into a server tree.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextSheen } from "@/components/ui/text-sheen";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function CtaBanner() {
  return (
    <section
      className="content-section py-24 sm:py-32 px-4"
      aria-labelledby="cta-heading"
    >
      <div className="mx-auto max-w-4xl">
        <RevealOnScroll
          variant="fade-up"
          className="relative rounded-3xl border overflow-hidden px-8 py-16 sm:px-16 text-center"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--scrim-white-10)",
          }}
        >
          {/* Background glow */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 80% 60% at 50% 100%, var(--brand-accent) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />

          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10">
            <RevealOnScroll variant="fade-up" delayMs={70}>
              <p
                className="text-sm font-semibold tracking-widest uppercase mb-4"
                style={{ color: "var(--brand-accent-text)" }}
              >
                Get started today
              </p>
            </RevealOnScroll>

            <RevealOnScroll variant="fade-up" delayMs={140}>
              <h2
                id="cta-heading"
                className="font-display text-(length:--step-4) font-bold leading-tight tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                <TextSheen text="Start managing properties" />{" "}
                <span className="text-gradient-gold">like a pro.</span>
              </h2>
            </RevealOnScroll>

            <RevealOnScroll variant="fade-up" delayMs={210}>
              <p
                className="mt-5 text-(length:--step-1) max-w-lg mx-auto"
                style={{ color: "var(--text-secondary)" }}
              >
                Bring your listings, leads and leases into one place. Free 14-day trial. No credit card required.
              </p>
            </RevealOnScroll>

            <RevealOnScroll
              variant="fade-up"
              delayMs={280}
              className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/register/">
                <Button size="lg">
                  Start free trial
                  <ArrowRight size={16} />
                </Button>
              </Link>
              {IS_DEMO ? (
                <Link href="/dashboard/">
                  <Button size="lg" variant="outline">
                    Explore demo
                  </Button>
                </Link>
              ) : (
                <Link href="/about/#contact">
                  <Button size="lg" variant="outline">
                    Book a demo
                  </Button>
                </Link>
              )}
            </RevealOnScroll>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
