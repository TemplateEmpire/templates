/* DEMO_CONTENT
 * Testimonials — fictitious venues and operators, DEMO data only.
 *
 * Composition: editorial portrait wall — a lead testimonial sits as
 * an oversized pull-quote at the top, then the remaining testimonials
 * lay out as a 2-column "chef's notebook" grid of newspaper-style
 * cards, each framed by thin accent rules. No marquee — that's the
 * usual house pattern; Mise reads as a printed editorial spread.
 *
 * Replace before publishing.
 */
"use client";

import { Quote } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { useMotionSafe } from "@/lib/motion";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

/* [DEMO_CONTENT: every testimonial is fictitious — replace with real
 * quotes before publishing] */
const LEAD = {
  quote: `${SITE_CONFIG.name} added 18% to our cover-throughput without our adding a single seat. Floor-plan turn predictions, kitchen-display routing, and a unified review inbox. That's the entire stack we'd been duct-taping together for years.`,
  name: "Astrid Halvorsen",
  role: "Director of Operations",
  firm: "Beaumont Hospitality Group",
  area: "8 venues · London & Manchester",
};

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  firm: string;
  area: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "The kitchen display board ended a decade of paper tickets and shouting. New hires pick it up in one shift, and the on-the-pass colour cue is genuinely useful.",
    name: "Sven Hartmann",
    role: "Head Chef",
    firm: "Hartmann Bistro",
    area: "Munich",
  },
  {
    quote:
      "Walk-in flow is the test for any floor-plan tool. Drag-to-seat actually works. We turned away half as many parties on Saturday and it wasn't close.",
    name: "Camila Restrepo",
    role: "Floor Manager",
    firm: "Casa Verde",
    area: "Medellín",
  },
  {
    quote: `We migrated 14 reservation channels into ${SITE_CONFIG.name} in a weekend. The 86'd toggle on menu items is the small detail that saved our service from a busted supplier delivery.`,
    name: "Yusuf Demir",
    role: "Owner",
    firm: "Bosphorus Grill",
    area: "Istanbul",
  },
  {
    quote:
      "The labour-cost vs revenue indicator on the shift calendar is the report our finance team used to build by hand. Now I see it before I publish the rota.",
    name: "Priya Iyer",
    role: "Director of Operations",
    firm: "Spice Route Group",
    area: "12 venues · Mumbai & Bengaluru",
  },
  {
    quote:
      "Bar inventory was always our weak spot. The waste log plus par-level alerts cut shrinkage by something like 30% in the first quarter. That's pure margin.",
    name: "Henrik Lund",
    role: "Bar Manager",
    firm: "Nordic Smoke",
    area: "Copenhagen",
  },
  {
    quote:
      "Aggregating every review platform into one inbox was the unlock. Reply rate up, review-score lift averaged 0.4 stars across the group in two months.",
    name: "Lina Okafor",
    role: "Founder",
    firm: "The Lagos Project",
    area: "3 venues · Lagos",
  },
  {
    quote:
      "The menu builder with allergen tags is what convinced me. We used to keep a printed cheat sheet in the kitchen; now every ticket has the dietary flag baked in.",
    name: "Mateo Ferrari",
    role: "Café Owner",
    firm: "Caffè Centro",
    area: "Milan",
  },
  {
    quote:
      "Ghost-kitchen analytics never saw a tool that respected our model. Hour-by-day revenue heatmap and per-station turn time told us where to staff up, within a fortnight.",
    name: "Akiko Yamamoto",
    role: "Operator",
    firm: "Tokyo Ghost Kitchens",
    area: "5 dark kitchens · Tokyo",
  },
];

export function Testimonials() {
  const isMotionSafe = useMotionSafe();

  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(5rem, 9vh, 9rem)", paddingBottom: "clamp(5rem, 9vh, 9rem)" }}
      aria-labelledby="testimonials-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.45]} radius={[0.85, 0.55]} intensity={0.08} />
        </div>
      </div>

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <MotionDiv
          className="mx-auto mb-14 max-w-2xl text-center"
          initial={isMotionSafe ? { opacity: 0, y: 24 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-5 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-(--brand-accent-text)">
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
            From the floor
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
          </p>
          <h2
            id="testimonials-heading"
            className="mb-5 font-display tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3.2vw + 0.5rem, 3.4rem)", lineHeight: "1.08", fontWeight: 400 }}
          >
            Trusted by{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              8,000+ venues
            </span>
          </h2>
          <p
            className="mx-auto font-display italic text-(--text-secondary) leading-relaxed"
            style={{ maxWidth: "44ch", fontSize: "clamp(1rem, 0.7vw + 0.6rem, 1.15rem)" }}
          >
            From sole owners to multi-site groups, {SITE_CONFIG.name} adapts to how your service
            actually runs.
          </p>
          <p className="mt-4 text-sm text-(--text-tertiary)">Sample testimonials. These people and companies are invented.</p>
        </MotionDiv>

        {/* Lead testimonial — oversized editorial pull-quote */}
        <LeadCard testimonial={LEAD} isMotionSafe={isMotionSafe} />

        {/* Sub-rule between lead and the wall */}
        <DecorativeRule className="mx-auto my-16" />

        {/* Wall of cards — 2-column editorial grid, no marquee */}
        <div className="grid gap-x-12 gap-y-14 sm:grid-cols-2">
          {TESTIMONIALS.map((t, i) => (
            <Portrait key={t.name} testimonial={t} index={i} isMotionSafe={isMotionSafe} />
          ))}
        </div>

        {/* Closing rule */}
        <DecorativeRule className="mx-auto mt-16" />
      </div>
    </section>
  );
}

function LeadCard({
  testimonial,
  isMotionSafe,
}: {
  testimonial: typeof LEAD;
  isMotionSafe: boolean;
}) {
  return (
    <MotionDiv
      className="mx-auto max-w-3xl text-center"
      initial={isMotionSafe ? { opacity: 0, y: 28 } : undefined}
      whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Decorative quote mark */}
      <Quote
        className="mx-auto mb-5 h-9 w-9"
        style={{ color: "var(--brand-accent-text)", opacity: 0.4 }}
        aria-hidden="true"
      />

      <blockquote
        className="font-display italic text-(--text-primary)"
        style={{
          fontSize: "clamp(1.5rem, 2.2vw + 0.5rem, 2.4rem)",
          lineHeight: "1.25",
          fontWeight: 400,
          letterSpacing: "-0.005em",
        }}
      >
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>

      {/* Signature flourish — a small handwritten-feel curl above the
       * attribution, the way an editorial spread closes a featured quote. */}
      <SignatureFlourish className="mx-auto mt-7" />

      {/* Attribution */}
      <figcaption className="mt-3 inline-flex flex-col items-center gap-2">
        <span
          className="font-display text-(--brand-accent)"
          style={{ fontSize: "0.95rem", fontWeight: 500 }}
        >
          - {testimonial.name}
        </span>
        <span className="text-xs text-(--text-tertiary)">
          <span className="font-display italic">{testimonial.role}</span>
          <span aria-hidden="true"> · </span>
          <span>{testimonial.firm}</span>
        </span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-(--text-tertiary) opacity-70">
          {testimonial.area}
        </span>
      </figcaption>
    </MotionDiv>
  );
}

function Portrait({
  testimonial,
  index,
  isMotionSafe,
}: {
  testimonial: Testimonial;
  index: number;
  isMotionSafe: boolean;
}) {
  return (
    <MotionDiv
      initial={isMotionSafe ? { opacity: 0, y: 18 } : undefined}
      whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: Math.min((index % 4) * 0.05, 0.18), ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col"
    >
      {/* Top accent rule */}
      <span
        aria-hidden="true"
        className="mb-5 inline-block h-px w-12 bg-(--brand-accent)"
        style={{ opacity: 0.7 }}
      />

      {/* Eyebrow — venue + area, small caps */}
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
        {testimonial.firm}
        <span aria-hidden="true" className="mx-2 text-(--text-tertiary)">·</span>
        <span className="text-(--text-tertiary)">{testimonial.area}</span>
      </p>

      {/* Pull quote — Lora italic, medium */}
      <blockquote
        className="font-display italic text-(--text-primary) leading-snug"
        style={{ fontSize: "clamp(1.1rem, 0.6vw + 0.7rem, 1.25rem)", fontWeight: 400 }}
      >
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>

      {/* Attribution */}
      <figcaption className="mt-5 text-sm">
        <span
          className="font-display text-(--text-primary)"
          style={{ fontWeight: 500 }}
        >
          {testimonial.name}
        </span>
        <span className="block text-xs text-(--text-tertiary) mt-0.5">
          <span className="font-display italic">{testimonial.role}</span>
        </span>
      </figcaption>
    </MotionDiv>
  );
}

/* Decorative rule — thin accent line with a single dot in the middle.
 * Brackets section transitions; mirrors the ornament used in features. */
function DecorativeRule({ className = "" }: { className?: string }) {
  return (
    <svg
      width="120"
      height="10"
      viewBox="0 0 120 10"
      className={className}
      aria-hidden="true"
      style={{ color: "var(--brand-accent-text)", opacity: 0.5 }}
    >
      <line x1="0" y1="5" x2="50" y2="5" stroke="currentColor" strokeWidth="1" />
      <circle cx="60" cy="5" r="2" fill="currentColor" />
      <line x1="70" y1="5" x2="120" y2="5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/* Signature flourish — a hand-drawn-feel curl that closes a pull quote.
 * A flowing bezier path with a terminal dot, evoking a chef's autograph
 * beneath their plated dish. */
function SignatureFlourish({ className = "" }: { className?: string }) {
  return (
    <svg
      width="120"
      height="22"
      viewBox="0 0 120 22"
      className={className}
      aria-hidden="true"
      style={{ color: "var(--brand-accent-text)", opacity: 0.7 }}
    >
      <path
        d="M4 14 C 14 4, 26 4, 36 14 S 58 24, 68 14 S 90 4, 100 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="106" cy="14" r="1.2" fill="currentColor" />
    </svg>
  );
}
