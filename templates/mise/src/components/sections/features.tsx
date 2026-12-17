/* DEMO_CONTENT
 * Mise feature highlights — recomposed as a "tasting menu" of eight
 * courses. Replaces the usual bento grid; each course is
 * a vertical-stacked entry with a Roman numeral, course name, prose
 * description, optional supporting note, and accompaniment bullets —
 * the form a printed bistro tasting menu takes.
 *
 * Replace copy and icons before publishing.
 */
"use client";

import {
  LayoutGrid,
  ChefHat,
  BookOpen,
  CalendarRange,
  Package,
  Users,
  Star,
  BarChart3,
} from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { useMotionSafe } from "@/lib/motion";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

/* Roman numerals I–VIII for the eight courses. Plain ASCII (not the
 * unicode characters Ⅰ Ⅱ) so they render reliably with Lora and
 * monospace fallbacks. */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

interface Course {
  icon: typeof LayoutGrid;
  /** Course name as it appears on the menu. */
  course: string;
  /** Short serif tagline — like the menu's italic description. */
  tagline: string;
  /** Long-form prose body. */
  description: string;
  /** Three accompaniments — bullet points beneath the description. */
  accompaniments: [string, string, string];
  /** Inline note to surface — e.g. compliance flag, integration list. */
  note?: string;
}

const COURSES: Course[] = [
  {
    icon: LayoutGrid,
    course: "Floor plan",
    tagline: "Tables, drag-and-drop, with state colour and turn-time hints.",
    description:
      "Hostess and front-of-house work from one truth. Walk-ins drop onto open tables with one tap; no-shows release with one tap; turn-time predictions surface as a hint badge per table, so the next party is seated before the bill is even printed.",
    accompaniments: [
      "Table state · Available · Reserved · Seated · Dirty",
      "Walk-in queue with SMS notifications",
      "Predictive turn-time per table",
    ],
    note: "Direct bookings + leading reservation platforms feed into one floor plan",
  },
  {
    icon: ChefHat,
    course: "Kitchen display",
    tagline: "Tickets, by station, with countdown colour cues from the pass.",
    description:
      "Four columns: New, In Progress, Ready, Served. Multi-station routing pulls grill, larder, and pastry in parallel. Allergen flags surface on every ticket. Bump-to-ready lives where the brigade can find it.",
    accompaniments: [
      "Multi-station routing: Grill · Larder · Pastry · Drinks",
      "Countdown colour at six and twelve minutes",
      "Recall and replate flow",
    ],
  },
  {
    icon: BookOpen,
    course: "Menu builder",
    tagline: "Items, modifiers, and a one-tap 86'd toggle.",
    description:
      "Categories with full modifier sets, allergen badges, and a one-tap 86'd toggle that flows to every ticket and every guest-facing menu in real time.",
    accompaniments: [
      "Modifiers, allergens, dietary tags",
      "86'd toggle propagates to ticket + guest menu",
      "Live item count and availability display",
    ],
    note: "Allergen tags from menu builder to ticket card to guest menu",
  },
  {
    icon: CalendarRange,
    course: "Reservations",
    tagline: "Direct bookings + leading reservation platforms. Every channel, one inbox.",
    description:
      "All booking sources land on one floor plan. No-show tracking and table-release flow keep the room turning. Confirmation cadence (booking, T-24h, T-2h) runs on auto.",
    accompaniments: [
      "Unified floor plan across all booking sources",
      "No-show tracking and table-release flow",
      "Confirmation cadence + waitlist auto-fill",
    ],
  },
  {
    icon: Package,
    course: "Inventory & waste",
    tagline: "Par levels, supplier links, and the waste log.",
    description:
      "Track every item against par level. Waste log captures spillage, shrinkage, and 86'd deliveries with reason codes. Supplier directory and reorder shortcuts live next to the items themselves.",
    accompaniments: [
      "Par-level alerts with low-stock badges",
      "Waste log with reason codes",
      "Supplier directory and reorder shortcuts",
    ],
  },
  {
    icon: Users,
    course: "Staff scheduling",
    tagline: "Shifts, swaps, and the labour-cost ratio you can see.",
    description:
      "Weekly shift calendar with role-colour bands, front of house, back of house, management. The labour-cost ratio surfaces before you publish the rota, not after. Shift-swap requests route to the GM with one approval.",
    accompaniments: [
      "Role-colour bands (FOH / BOH / Mgmt)",
      "Labour-cost ratio per shift and per service",
      "Shift-swap request flow",
    ],
  },
  {
    icon: Star,
    course: "Review aggregator",
    tagline: "Leading review platforms: one inbox, sentiment-tagged.",
    description:
      "Every review across every platform you wire in lands in one inbox. Sentiment is auto-tagged so you can prioritise replies. The composer respects each platform's tone so the voice fits where the reply lands.",
    accompaniments: [
      "Per-source breakdown across connected platforms",
      "Sentiment auto-tagging",
      "Reply composer with per-platform tone",
    ],
  },
  {
    icon: BarChart3,
    course: "Revenue analytics",
    tagline: "Covers, turn-time, spend per head, the lens you actually need.",
    description:
      "Covers per day, revenue heatmap (hour-of-day × day-of-week), table-utilisation rate, and average spend per head. The lens that turns service into a P&L conversation, not a feeling.",
    accompaniments: [
      "Hour-of-day × day-of-week revenue heatmap",
      "Table-utilisation rate",
      "Avg spend per head and per cover",
    ],
    note: "Multi-venue benchmarking on the Multi-site plan",
  },
];

export function Features() {
  const isMotionSafe = useMotionSafe();

  return (
    <section
      id="features"
      className="relative px-6"
      style={{ paddingTop: "clamp(5rem, 9vh, 9rem)", paddingBottom: "clamp(5rem, 9vh, 9rem)" }}
      aria-labelledby="features-heading"
    >
      {/* Ambient glow — soft, centred behind the header */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.18]} radius={[0.55, 0.4]} intensity={0.1} />
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
        {/* ── Header ─────────────────────────────────────────────── */}
        <MotionDiv
          className="mb-16 text-center"
          initial={isMotionSafe ? { opacity: 0, y: 24 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-5 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-(--brand-accent-text)">
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
            The tasting menu
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
          </p>
          <h2
            id="features-heading"
            className="mb-5 font-display tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3.2vw + 0.5rem, 3.4rem)", lineHeight: "1.08", fontWeight: 400 }}
          >
            Eight courses,{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              one service.
            </span>
          </h2>
          <p
            className="mx-auto font-display italic text-(--text-secondary) leading-relaxed"
            style={{ maxWidth: "44ch", fontSize: "clamp(1rem, 0.7vw + 0.6rem, 1.15rem)" }}
          >
            From the first reservation to the last cover, {SITE_CONFIG.name} handles the whole
            choreography of service.
          </p>
          {/* Decorative ornament */}
          <CourseOrnament className="mx-auto mt-8" />
        </MotionDiv>

        {/* ── Courses, vertical-stacked with inter-course ornament ─── */}
        <ol className="flex flex-col">
          {COURSES.map((c, i) => (
            <CourseRow
              key={c.course}
              course={c}
              numeral={ROMAN[i] ?? String(i + 1)}
              index={i}
              isLast={i === COURSES.length - 1}
              isMotionSafe={isMotionSafe}
            />
          ))}
        </ol>

        {/* Closing ornament */}
        <CourseOrnament className="mx-auto mt-12" />
      </div>
    </section>
  );
}

function CourseRow({
  course,
  numeral,
  index,
  isLast,
  isMotionSafe,
}: {
  course: Course;
  numeral: string;
  index: number;
  isLast: boolean;
  isMotionSafe: boolean;
}) {
  const Icon = course.icon;
  return (
    <li className="relative">
    {/* Decorative ornament between courses — replaces a plain border with a
     * small flourish, like the typographic device a printed tasting menu
     * uses to separate dishes. Hidden after the last course. */}
    {!isLast && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 bg-(--bg-deep) px-3"
      >
        <CourseOrnament />
      </span>
    )}
    {!isLast && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--brand-accent) 18%, transparent) 50%, transparent 100%)",
        }}
      />
    )}
    <MotionDiv
      className="relative grid grid-cols-[88px_1fr] gap-6 sm:gap-10 py-10 sm:py-14"
      initial={isMotionSafe ? { opacity: 0, y: 20 } : undefined}
      whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.04, 0.16), ease: [0.22, 1, 0.36, 1] }}
    >
      {/* ── Numeral + icon column ──────────────────────────────── */}
      <div className="relative pt-2">
        <div
          className="font-display text-(--brand-accent) leading-none select-none"
          style={{ fontSize: "clamp(2.6rem, 3vw + 1rem, 4rem)", fontWeight: 400, opacity: 0.85 }}
          aria-hidden="true"
        >
          {numeral}
        </div>
        <div className="mt-3 flex h-9 w-9 items-center justify-center rounded-lg border border-(--brand-accent)/30 bg-(--brand-accent)/8">
          <Icon className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
        </div>
      </div>

      {/* ── Course copy column ─────────────────────────────────── */}
      <div>
        <h3
          className="font-display text-(--text-primary)"
          style={{ fontSize: "clamp(1.35rem, 1.4vw + 0.5rem, 1.75rem)", fontWeight: 500, lineHeight: "1.2" }}
        >
          {course.course}
        </h3>
        <p
          className="mt-1.5 font-display italic text-(--brand-accent-text)"
          style={{ fontSize: "clamp(0.95rem, 0.5vw + 0.6rem, 1.05rem)", lineHeight: "1.5" }}
        >
          {course.tagline}
        </p>

        <p className="mt-5 text-(--text-secondary) leading-relaxed" style={{ fontSize: "0.95rem" }}>
          {index === 0 && course.description.length > 0 ? (
            <>
              <span className="initial-cap initial-cap--lead">{course.description[0]}</span>
              {course.description.slice(1)}
            </>
          ) : (
            course.description
          )}
        </p>

        {/* Accompaniments — like a list of pairings beneath a course */}
        <ul className="mt-5 flex flex-col gap-2.5">
          {course.accompaniments.map((a) => (
            <li
              key={a}
              className="flex items-baseline gap-3 text-sm text-(--text-secondary)"
            >
              <span
                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-(--brand-accent)"
                aria-hidden="true"
              />
              <span>{a}</span>
            </li>
          ))}
        </ul>

        {/* Optional inline note — like a chef's footnote */}
        {course.note && (
          <p
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-(--brand-accent)/20 bg-(--brand-accent)/6 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-(--brand-accent-text)"
          >
            <span className="inline-block h-1 w-1 rounded-full bg-(--brand-accent)" aria-hidden="true" />
            {course.note}
          </p>
        )}
      </div>
    </MotionDiv>
    </li>
  );
}

/* Decorative ornament — small SVG flourish that frames section headers
 * and section closes, the way a tasting-menu page is bracketed. */
function CourseOrnament({ className = "" }: { className?: string }) {
  return (
    <svg
      width="84"
      height="14"
      viewBox="0 0 84 14"
      className={className}
      aria-hidden="true"
      style={{ color: "var(--brand-accent-text)", opacity: 0.55 }}
    >
      <line x1="0" y1="7" x2="32" y2="7" stroke="currentColor" strokeWidth="1" />
      <circle cx="42" cy="7" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="42" cy="7" r="0.8" fill="currentColor" />
      <line x1="52" y1="7" x2="84" y2="7" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
