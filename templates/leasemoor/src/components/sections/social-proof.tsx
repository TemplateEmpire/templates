/* DEMO_CONTENT: these testimonials are invented. Replace them with real,
 * consented quotes before you publish. */
/*
 * Server Component shell — uses <RevealOnScroll> for adaptive scroll-triggered
 * entrance animations.
 */
import { Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const TESTIMONIALS = [
  {
    quote:
      "Leasemoor replaced four separate tools for our team. The listing-to-lead pipeline is seamless, and our first quarter on the platform was the cleanest handoff we have run.",
    name: "Sarah Whitmore",
    initials: "SW",
    role: "Senior Agent, Northbeam Realty",
    rating: 5,
    avatarColor: "var(--brand-accent)",
  },
  {
    quote:
      "The showing scheduler alone saves me 3–4 hours every week. Clients book directly into my calendar and get automated reminders. No more no-shows.",
    name: "Tom Kerr",
    initials: "TK",
    role: "Independent Broker, Cresta House",
    rating: 5,
    avatarColor: "var(--chart-2)",
  },
  {
    quote:
      "As a brokerage owner, the team analytics dashboard gives me a weekly view of every agent's pipeline without chasing them for updates. Game-changer.",
    name: "Priya Nair",
    initials: "PN",
    role: "Principal, Loom & Lane Real Estate",
    rating: 5,
    avatarColor: "var(--status-active)",
  },
  {
    quote:
      "MLS auto-sync means my listings are live everywhere within minutes. Leasemoor handles the data entry I used to dread. My clients notice how polished everything looks.",
    name: "Marcus Reid",
    initials: "MR",
    role: "Senior Agent, Beacon HQ Properties",
    rating: 5,
    avatarColor: "var(--status-pending-text)",
  },
];

export default function SocialProof() {
  return (
    <section
      className="content-section py-24 sm:py-32 px-4 border-t"
      style={{ borderColor: "var(--scrim-white-06)" }}
      aria-labelledby="social-proof-heading"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-16">
          <RevealOnScroll variant="fade-up">
            <p
              className="text-sm font-semibold tracking-widest uppercase mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Testimonials
            </p>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={70}>
            <h2
              id="social-proof-heading"
              className="font-display text-(length:--step-4) font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              What agents say
            </h2>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={140}>
            <p
              className="mt-4 text-(length:--step-1) max-w-xl mx-auto"
              style={{ color: "var(--text-secondary)" }}
            >
              Sample testimonials. These people and companies are invented.
            </p>
          </RevealOnScroll>
        </div>

        {/* Lead testimonial — editorial big-quote */}
        {(() => {
          const lead = TESTIMONIALS[0];
          return (
            <RevealOnScroll variant="fade-up" delayMs={100} className="mb-10">
              <blockquote
                className="relative rounded-3xl border p-8 sm:p-12 overflow-hidden"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--brand-accent)",
                  boxShadow: "0 0 40px var(--brand-accent-glow)",
                }}
              >
                {/* Decorative accent quote glyph */}
                <span
                  aria-hidden="true"
                  className="absolute -top-2 left-6 font-display font-bold leading-none select-none"
                  style={{
                    fontSize: "clamp(6rem, 12vw, 10rem)",
                    color: "var(--brand-accent)",
                    opacity: 0.12,
                  }}
                >
                  &ldquo;
                </span>

                <div className="relative flex flex-col gap-6">
                  <div className="flex gap-1" role="img" aria-label={`${lead.rating} out of 5 stars`}>
                    {Array.from({ length: lead.rating }).map((_, j) => (
                      <Star
                        key={j}
                        size={18}
                        fill="var(--brand-accent)"
                        strokeWidth={0}
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  <p
                    className="font-display text-(length:--step-2) sm:text-(length:--step-3) leading-snug tracking-tight"
                    style={{ color: "var(--text-primary)" }}
                  >
                    &ldquo;{lead.quote}&rdquo;
                  </p>

                  <footer className="flex items-center gap-4">
                    <Avatar size="lg">
                      <AvatarFallback style={{ background: lead.avatarColor, color: "var(--on-accent)" }}>
                        {lead.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p
                        className="text-base font-semibold leading-none"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {lead.name}
                      </p>
                      <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
                        {lead.role}
                      </p>
                    </div>
                  </footer>
                </div>
              </blockquote>
            </RevealOnScroll>
          );
        })()}

        {/* Secondary testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {TESTIMONIALS.slice(1).map((t, i) => (
            <RevealOnScroll key={t.name} variant="fade-up" delayMs={170 + i * 70}>
              <blockquote
                className="rounded-2xl border p-6 flex flex-col gap-5 h-full"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--scrim-white-08)",
                }}
              >
                {/* Stars */}
                <div className="flex gap-1" role="img" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star
                      key={j}
                      size={14}
                      fill="var(--brand-accent)"
                      strokeWidth={0}
                      aria-hidden="true"
                    />
                  ))}
                </div>

                {/* Quote */}
                <p
                  className="text-sm leading-relaxed flex-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  &ldquo;{t.quote}&rdquo;
                </p>

                {/* Author */}
                <footer className="flex items-center gap-3">
                  <Avatar size="md">
                    <AvatarFallback style={{ background: t.avatarColor, color: "var(--on-accent)" }}>
                      {t.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p
                      className="text-sm font-semibold leading-none"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {t.name}
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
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
