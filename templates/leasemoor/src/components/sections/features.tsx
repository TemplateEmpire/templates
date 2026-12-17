/*
 * Server Component shell — uses <RevealOnScroll> for adaptive scroll-triggered
 * entrance animations. Hover lift remains a Tailwind utility.
 */
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { List, Users, CalendarDays, MapPin, BarChart3, Zap } from "lucide-react";

const FEATURES = [
  {
    icon: List,
    title: "Listings Made Simple",
    description:
      "Publish and manage every property in one place. Rich photo galleries, custom status tracking, and automatic syndication across major portals.",
    gradient: "from-[var(--brand-accent-subtle)] to-transparent",
    iconColor: "var(--brand-accent)",
  },
  {
    icon: Users,
    title: "Integrated Lead CRM",
    description:
      "Track every enquiry from first contact to signature. Lead scoring, source attribution, automated follow-up sequences, and pipeline kanban view.",
    gradient: "from-[var(--brand-secondary-subtle)] to-transparent",
    iconColor: "var(--brand-secondary)",
  },
  {
    icon: CalendarDays,
    title: "Showing Scheduler",
    description:
      "Eliminate the back-and-forth. Leads book their own viewing slots from your live availability. Automated confirmations and reminders for all parties.",
    gradient: "from-[var(--glow-success-faint)] to-transparent",
    iconColor: "var(--status-active)",
  },
  {
    icon: MapPin,
    title: "Map-Centric View",
    description:
      "Switch any listing grid to an interactive map view. Visualise your portfolio geographically and send buyers a curated map of shortlisted properties.",
    gradient: "from-[var(--brand-accent-subtle)] to-transparent",
    iconColor: "var(--brand-accent)",
  },
  {
    icon: BarChart3,
    title: "Revenue Analytics",
    description:
      "Track commission, pipeline value, and agent performance in real time. Export monthly reports for your broker or accountant in one click.",
    gradient: "from-[var(--brand-secondary-subtle)] to-transparent",
    iconColor: "var(--brand-secondary)",
  },
  {
    icon: Zap,
    title: "MLS & Portal Sync",
    description:
      "Connect your local MLS board and auto-sync listings to Zillow and other major listing portals. One edit, everywhere updated: no duplicate entry.",
    gradient: "from-[var(--glow-warning-faint)] to-transparent",
    iconColor: "var(--status-pending)",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="content-section py-24 sm:py-32 px-4"
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section header */}
        <div className="max-w-2xl mb-16">
          <RevealOnScroll variant="fade-up">
            <p
              className="text-sm font-semibold tracking-widest uppercase mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Everything you need
            </p>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={70}>
            <h2
              id="features-heading"
              className="font-display text-(length:--step-4) font-bold leading-tight tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              One platform. Every deal.
            </h2>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={140}>
            <p
              className="mt-4 text-(length:--step-1) leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Leasemoor replaces the patchwork of tools most agents rely on, CRM, scheduler,
              listing software, and analytics, all in one cohesive workspace.
            </p>
          </RevealOnScroll>
        </div>

        {/* Feature grid */}
        <CardHighlighter>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <RevealOnScroll
                  key={f.title}
                  variant="fade-up"
                  delayMs={100 + i * 70}
                  className="transition-transform duration-200 ease-out hover:-translate-y-[3px]"
                >
                  <article>
                    <BorderGlow glowColor="var(--p-accent-600)" borderRadius="1rem">
                    <SpotlightCard
                      spotlightColor="var(--glow-accent-faint)"
                      className="card-highlighter-item group relative rounded-2xl border border-[var(--scrim-white-08)] bg-[var(--bg-surface)] p-6 overflow-hidden transition-all duration-300 hover:border-[var(--scrim-white-16)] h-full"
                    >
                      {/* Gradient tint */}
                      <div
                        className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                        aria-hidden="true"
                      />

                      <div className="relative z-10">
                        <div
                          className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border"
                          style={{
                            backgroundColor: "var(--bg-elevated)",
                            borderColor: "var(--scrim-white-10)",
                            color: f.iconColor,
                          }}
                        >
                          <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                        </div>

                        <h3
                          className="mb-2.5 text-base font-semibold leading-snug"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {f.title}
                        </h3>
                        <p
                          className="text-sm leading-relaxed"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {f.description}
                        </p>
                      </div>
                    </SpotlightCard>
                  </BorderGlow>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        </CardHighlighter>
      </div>
    </section>
  );
}
