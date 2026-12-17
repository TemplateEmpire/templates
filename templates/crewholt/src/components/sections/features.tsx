import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import {
  UserPlus,
  BookOpen,
  Users,
  BarChart3,
  TrendingUp,
  Plug2,
} from "lucide-react";

const FEATURES = [
  {
    icon: UserPlus,
    title: "Hire faster, together",
    desc: "Move candidates through a shared kanban pipeline with scorecards your hiring managers actually fill in. Offers go out from the same page.",
    color: "var(--viz-indigo-tint-10)",
    iconColor: "var(--brand-rose)",
  },
  {
    icon: BookOpen,
    title: "Day 1 confidence",
    desc: "Laptop provisioned, accounts created, buddy assigned, manager prepped. Every checklist item closed before the first day.",
    color: "var(--viz-coral-tint-10)",
    iconColor: "var(--brand-coral)",
  },
  {
    icon: Users,
    title: "People Directory",
    desc: "One searchable source for who's on the team, who they report to, which timezone they're in, and how to reach them. No more stale spreadsheet that nobody trusts.",
    color: "var(--viz-green-tint-10)",
    iconColor: "var(--status-active)",
  },
  {
    icon: BarChart3,
    title: "Run a review cycle without spreadsheets",
    desc: "Launch a 50-person review in 4 clicks: self-assessments, 360 feedback, calibration, and compensation outcomes all on one timeline.",
    color: "var(--viz-indigo-tint-10)",
    iconColor: "var(--brand-rose)",
  },
  {
    icon: TrendingUp,
    title: "Leave & Time",
    desc: "Request, approve, and sync to the team calendar in seconds. Managers see who's out, when, and why, without chasing a single email thread.",
    color: "var(--viz-amber-tint-10)",
    iconColor: "var(--status-away)",
  },
  {
    icon: Plug2,
    title: "Integrations",
    desc: "Two-way sync to your ATS, payroll, SSO/SCIM, and team chat, so the offer accepted in Crewholt provisions the laptop, the calendar, and the payslip automatically.",
    color: "var(--viz-coral-tint-10)",
    iconColor: "var(--brand-coral)",
  },
] as const;

export function Features() {
  // Normal-flow section: each row reveals once as it scrolls into view via
  // RevealOnScroll (SSR-visible, reduced-motion- and no-JS-safe). Replaces the
  // former pinned + scrubbed GSAP timeline, which rendered every card at
  // opacity:0 in the SSR HTML and left the whole section invisible whenever the
  // ScrollTrigger didn't fire (reduced-motion early-return, no-JS, refresh race)
  // — and inflated the page to several screens of pinned scroll distance.
  return (
    <section
      id="features"
      style={{
        paddingTop: "clamp(3rem, 6vh, 8rem)",
        paddingBottom: "clamp(3rem, 6vh, 8rem)",
      }}
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <RevealOnScroll className="text-center mb-16">
          <h2
            id="features-heading"
            className="font-bold text-(--text-primary)"
            style={{ fontSize: "var(--step-4)" }}
          >
            The six rituals HR runs every week, in one place
          </h2>
          <p
            className="mt-4 text-(--text-secondary) max-w-xl mx-auto"
            style={{ fontSize: "var(--step-0)" }}
          >
            Hire, onboard, review, approve, report, integrate. Crewholt runs each
            of them on a single timeline, and gets out of the way for the rest.
          </p>
        </RevealOnScroll>

        {/* Grid */}
        <CardHighlighter>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <RevealOnScroll
                  as="li"
                  key={feat.title}
                  variant="fade-up"
                  delayMs={(i % 3) * 70}
                >
                  <BorderGlow
                    glowColor="var(--glow-accent)"
                    borderRadius="0"
                    className="h-full"
                  >
                    <SpotlightCard
                      spotlightColor="var(--glow-accent-soft)"
                      className="card-highlighter-item panel h-full hover:border-(--border-hover) hover:shadow-sm transition-all duration-200"
                    >
                      <div className="relative p-6">
                        <span
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl mb-4"
                          style={{ background: feat.color }}
                          aria-hidden="true"
                        >
                          <Icon
                            className="h-5 w-5"
                            style={{ color: feat.iconColor }}
                          />
                        </span>
                        <h3 className="font-semibold text-(--text-primary) text-base mb-1.5">
                          {feat.title}
                        </h3>
                        <p className="text-sm text-(--text-secondary) leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>
                    </SpotlightCard>
                  </BorderGlow>
                </RevealOnScroll>
              );
            })}
          </ul>
        </CardHighlighter>
      </div>
    </section>
  );
}
