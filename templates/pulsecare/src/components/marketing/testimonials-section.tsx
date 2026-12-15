"use client";

import { useEffect, useRef } from "react";
import { Star } from "lucide-react";
import { useMotionSafe } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

/* ── data ───────────────────────────────────────────────────────────── */

const TESTIMONIALS = [
  {
    quote: `${SITE_CONFIG.name} replaced three separate tools. Our front desk now manages scheduling, messaging, and referrals in one place. The efficiency gains were immediate.`,
    name: "Dr. Sarah Chen",
    role: "Medical Director",
    org: "Pacific Health System",
    initials: "SC",
    avatarColor: "bg-primary",
  },
  {
    quote: "The PHI masking feature alone was worth the switch. HIPAA audits used to take days. Now our compliance team completes them in hours with complete confidence.",
    name: "James Okafor",
    role: "Chief Information Officer",
    org: "Northwest Regional Medical",
    initials: "JO",
    avatarColor: "bg-primary",
  },
  {
    quote: "Our patient satisfaction scores went from 3.2 to 4.7 after switching. The portal is so easy that patients actually use it. Every single visit.",
    name: "Maria Santos",
    role: "Practice Manager",
    org: "Sunrise Family Medicine",
    initials: "MS",
    avatarColor: "bg-primary",
  },
  {
    quote: "We went live on a Friday afternoon. By Monday morning, 60% of our patients had already booked through the portal. The onboarding was that smooth.",
    name: "Dr. Raj Patel",
    role: "Cardiologist",
    org: "Boston Heart Center",
    initials: "RP",
    avatarColor: "bg-primary",
  },
  {
    quote: "The role-based access system is exactly what a multi-site practice needs. Our nurses, admins, and providers all have the right level of access. Only wish the mobile app loaded faster on older devices.",
    name: "Lisa Thompson",
    role: "Head of Nursing",
    org: "Valley General Hospital",
    initials: "LT",
    avatarColor: "bg-primary",
    rating: 4,
  },
  {
    quote: `EHR integration was live in under 20 minutes. I've seen enterprise EHR projects take six months. ${SITE_CONFIG.name}'s connectors are genuinely best-in-class.`,
    name: "Michael Chen",
    role: "IT Director",
    org: "HealthFirst Group",
    initials: "MC",
    avatarColor: "bg-primary",
  },
  {
    quote: "I can finally review a patient's full longitudinal history before they walk in. The trend charts flag things I might have missed in a dense notes view.",
    name: "Dr. Emily Rodriguez",
    role: "Family Physician",
    org: "CarePoint Clinics",
    initials: "ER",
    avatarColor: "bg-destructive",
  },
  {
    quote: "Billing used to take my team two days per week. Automated coding suggestions cut that to half a day. The ROI was visible in the first month.",
    name: "Amanda Wu",
    role: "Revenue Cycle Manager",
    org: "Premier Medical Group",
    initials: "AW",
    avatarColor: "bg-accent",
  },
  {
    quote: "The 99.9% uptime guarantee isn't marketing copy. We've never had a critical outage. For a 24-hour emergency department, that reliability is non-negotiable.",
    name: "Dr. James Miller",
    role: "Chief Medical Officer",
    org: "Apex Health Network",
    initials: "JM",
    avatarColor: "bg-primary",
  },
  {
    quote: "No-show rates dropped 38% in the first quarter after we turned on automated reminders. That's real revenue recovered with zero additional staff effort.",
    name: "Sandra Lee",
    role: "Practice Administrator",
    org: "Lakeside Family Care",
    initials: "SL",
    avatarColor: "bg-primary",
  },
  {
    quote: "Patients message us instead of calling. Our phone volume dropped by nearly half. Staff are happier, response times are faster, and nothing falls through the cracks.",
    name: "Dr. Kevin Park",
    role: "Internist",
    org: "Metro Health Partners",
    initials: "KP",
    avatarColor: "bg-primary",
  },
  {
    quote: "The analytics dashboard showed us that 40% of our appointments were clustered on two days. We rebalanced our schedule and cut patient wait times by 22 minutes on average.",
    name: "Rachel Torres",
    role: "Head of Patient Experience",
    org: "Harmony Health",
    initials: "RT",
    avatarColor: "bg-primary",
  },
];

const COLUMNS = [
  TESTIMONIALS.slice(0, 4),
  TESTIMONIALS.slice(4, 8),
  TESTIMONIALS.slice(8, 12),
];

/* ── sub-components ─────────────────────────────────────────────────── */

function StarRating({ rating = 5 }: { rating?: number }) {
  return (
    <div className="flex gap-0.5 mb-3" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("h-3.5 w-3.5", i < rating ? "fill-primary text-accent-foreground" : "fill-muted text-muted")} aria-hidden="true" />
      ))}
    </div>
  );
}

function TestimonialCard({ quote, name, role, org, initials, avatarColor, rating }: (typeof TESTIMONIALS)[0]) {
  return (
    <div className="mb-4">
      <div className="glass-card rounded-2xl p-5">
        <StarRating rating={rating} />
        <blockquote>
          <p className="text-sm leading-relaxed text-foreground/80">
            &ldquo;{quote}&rdquo;
          </p>
        </blockquote>
        <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
              avatarColor,
            )}
            aria-hidden="true"
          >
            {initials}
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">{name}</div>
            <div className="text-xs text-muted-foreground">{role} · {org}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MarqueeColumn({
  items,
  speed = 0.5,
  disabled = false,
}: {
  items: typeof TESTIMONIALS;
  speed?: number;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (disabled) return;
    const el = ref.current;
    if (!el) return;

    let offset = 0;
    let animationId: number;

    const animate = () => {
      offset += speed;
      const halfHeight = el.scrollHeight / 2;
      if (offset >= halfHeight) offset = 0;
      el.style.transform = `translateY(-${offset}px)`;
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [speed, disabled]);

  const doubled = [...items, ...items];

  return (
    <div className="relative h-[600px] overflow-hidden">
      <div ref={ref}>
        {doubled.map((t, i) => (
          <TestimonialCard key={i} {...t} />
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24 z-10"
        style={{ backgroundImage: "linear-gradient(to bottom, var(--background), transparent)" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-10"
        style={{ backgroundImage: "linear-gradient(to top, var(--background), transparent)" }}
        aria-hidden="true"
      />
    </div>
  );
}

/* ── section ────────────────────────────────────────────────────────── */

export function TestimonialsSection() {
  const motionSafe = useMotionSafe();

  return (
    <section
      className="relative overflow-hidden"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
      aria-labelledby="testimonials-heading"
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 50% at 50% 50%, var(--glow-faint), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center" style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">
            Wall of love
          </p>
          <h2
            id="testimonials-heading"
            className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Trusted by 2,400+ care teams
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            From single-physician practices to large health systems, {SITE_CONFIG.name}
            is how modern care teams operate.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">Sample testimonials. These people and companies are invented.</p>
        </div>

        {/* Mobile — single column */}
        <div className="sm:hidden">
          <MarqueeColumn items={TESTIMONIALS} speed={0.5} disabled={!motionSafe} />
        </div>

        {/* Desktop — three columns at staggered speeds */}
        <div className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          <MarqueeColumn items={COLUMNS[0]!} speed={0.45} disabled={!motionSafe} />
          <MarqueeColumn items={COLUMNS[1]!} speed={0.6}  disabled={!motionSafe} />
          <div className="hidden lg:block">
            <MarqueeColumn items={COLUMNS[2]!} speed={0.38} disabled={!motionSafe} />
          </div>
        </div>
      </div>
    </section>
  );
}
