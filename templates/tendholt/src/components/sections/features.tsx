/* DEMO_CONTENT
 * Features section for Tendholt — Service Business CRM.
 * Replace copy, icons, and callouts with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  Calendar,
  CreditCard,
  MessageSquare,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { gsap } from "@/lib/gsap";
import { BRAND, DURATION, STAGGER } from "@/lib/tokens";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { BorderGlow } from "@/components/ui/border-glow";

interface Feature {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  callout: string;
}

const FEATURES: Feature[] = [
  {
    icon: Calendar,
    title: "Smart booking calendar",
    description:
      "Clients self-book in seconds. Your calendar syncs across devices with drag-to-reschedule and automatic conflict checks.",
    callout: "Zero double-bookings",
  },
  {
    icon: Users,
    title: "Client profiles & history",
    description:
      "Every visit, note, and preference in one place. Loyalty tiers update automatically so you always know your top clients.",
    callout: "Full visit timeline",
  },
  {
    icon: CreditCard,
    title: "Payments & tipping",
    description:
      "Collect deposits, charge on the day, and accept tips, all from the same screen. Automatic receipts, zero awkwardness.",
    callout: "Deposits + tips built-in",
  },
  {
    icon: Star,
    title: "Reviews aggregation",
    description:
      "Pull in Google and Facebook reviews automatically. Respond, flag, and track trends without leaving Tendholt.",
    callout: "Google reviews included",
  },
  {
    icon: MessageSquare,
    title: "Automated reminders",
    description:
      "SMS and email reminders fire at the right time. Clients get a nudge without you lifting a finger.",
    callout: "Text and email",
  },
  {
    icon: Zap,
    title: "Service catalogue",
    description:
      "Organise services into packages, set durations, and toggle visibility instantly. Upsell bundles during booking with a click.",
    callout: "Package bundles",
  },
] as const;

export function Features() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(headerRef.current, {
        y: 32,
        duration: DURATION.slow,
        ease: "power3.out",
        scrollTrigger: { trigger: headerRef.current, start: "top 88%", once: true },
      });

      if (!cardsRef.current) return;
      const cards = gsap.utils.toArray<HTMLElement>(cardsRef.current.children);
      gsap.from(cards, {
        y: 40,
        duration: DURATION.smooth,
        stagger: STAGGER.base,
        ease: "power3.out",
        scrollTrigger: { trigger: cardsRef.current, start: "top 88%", once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="features"
      className="page-section relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 9rem)", paddingBottom: "clamp(4rem, 8vh, 9rem)" }}
      aria-labelledby="features-heading"
    >
      {/* Glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 hidden dark:block"
        aria-hidden="true"
      >
        <AmbientGlow color={BRAND.glow.glowColor} bg={BRAND.glow.glowBg} centre={[0.5, 0.4]} radius={[0.85, 0.55]} intensity={0.30} />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div ref={headerRef} className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Everything you need
          </p>
          <h2
            id="features-heading"
            className="mb-4 font-display text-4xl font-semibold tracking-tight text-(--text-primary) md:text-5xl"
          >
            Built for how you actually work
          </h2>
          <p className="text-lg text-(--text-secondary)">
            From the first booking to the fifth-star review, Tendholt keeps everything connected so
            you never lose a client or miss a beat.
          </p>
        </div>

        {/* Feature grid */}
        <ul ref={cardsRef} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <BorderGlow className="h-full">
                <div className="flex h-full flex-col gap-4 rounded-2xl bg-(--bg-elevated) p-6">
                  {/* Icon */}
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                    <feature.icon
                      aria-hidden="true"
                      className="h-5 w-5 text-(--brand-accent-text)"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col gap-2">
                    <h3 className="text-base font-semibold text-(--text-primary)">{feature.title}</h3>
                    <p className="flex-1 text-sm leading-relaxed text-(--text-secondary)">
                      {feature.description}
                    </p>
                  </div>

                  {/* Callout chip */}
                  <div className="mt-auto">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-(--brand-accent)/10 px-3 py-1 text-xs font-medium text-(--brand-accent-text)">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-(--brand-accent)"
                        aria-hidden="true"
                      />
                      {feature.callout}
                    </span>
                  </div>
                </div>
              </BorderGlow>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
