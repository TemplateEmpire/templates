/* DEMO_CONTENT */
/*
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { useMotionPreference } from "@/hooks/use-motion-preference";

/* DEMO_CONTENT: invented people and companies, labelled as samples on the page.
 * Replace them with real, approved quotes before you publish. */
const TESTIMONIALS = [
  { quote: `${SITE_CONFIG.name} cut our weekly content cycle from three days to one. The brand-voice profile means I'm reviewing, not rewriting.`, name: "Maya Ellison", role: "Head of Marketing", company: "Northwind Studio", initials: "ME" },
  { quote: "Onboarding took twenty minutes. By lunch the team was shipping launch copy that didn't need a second pass through brand.", name: "Tom Bradbury", role: "VP Product", company: "Cadence Labs", initials: "TB" },
  { quote: `We tried four AI writing tools before ${SITE_CONFIG.name}. It's the only one that actually reads our existing docs before suggesting.`, name: "Priya Raman", role: "Founder & CEO", company: "Fernbrook", initials: "PR" },
  { quote: "My job used to be cleaning up AI drafts. Now it's reviewing finished work. The voice consistency across the team is the unlock.", name: "Daniel Okafor", role: "Content Lead", company: "Lightfoot Media", initials: "DO" },
  { quote: `Two writers, twelve product surfaces, twelve languages. ${SITE_CONFIG.name} keeps every release note sounding like one team wrote it.`, name: "Sofia Marchetti", role: "PMM", company: "Voltaic", initials: "SM" },
  { quote: "The onboarding emails it drafted lifted activation 23%. We didn't change the flow - just the words.", name: "Ewan Hartley", role: "Growth Lead", company: "Braid & Co", initials: "EH" },
  { quote: "Our API tokens, our retrieval store, our voice profile - wired into the editor in one afternoon. Engineering loved it.", name: "Nina Kowalski", role: "CTO", company: "Hollowmere", initials: "NK" },
  { quote: `I run marketing solo. ${SITE_CONFIG.name} is the difference between shipping one campaign a week and shipping three.`, name: "Rafael Duarte", role: "Solo Founder", company: "Tessellate", initials: "RD" },
  { quote: "Migrated four years of writing guidelines in a weekend. The voice match score is high enough that legal stopped flagging the drafts.", name: "Grace Whitfield", role: "Content Director", company: "Orrery Health", initials: "GW" },
  { quote: `Cancelled three other tools the same month we adopted ${SITE_CONFIG.name}. The TCO maths is unambiguous.`, name: "Omar Haddad", role: "Head of Growth", company: "Kestrel Freight", initials: "OH" },
  { quote: "A writing tool that happens to be powered by AI - invite the team, share a brand-voice profile, and reviews stop turning into rewrites.", name: "Lena Vogt", role: "Engineering Lead", company: "Saltmarsh", initials: "LV" },
  { quote: `Our regional teams write in twelve languages. ${SITE_CONFIG.name} keeps the brand intact across all of them, which used to be impossible.`, name: "Callum Reid", role: "Localisation Lead", company: "Thistlewood", initials: "CR" },
];

const COLUMNS = [
  TESTIMONIALS.slice(0, 4),
  TESTIMONIALS.slice(4, 8),
  TESTIMONIALS.slice(8, 12),
];

function TestimonialCard({
  quote,
  name,
  role,
  company,
  initials,
}: (typeof TESTIMONIALS)[0]) {
  return (
    <div className="mb-4">
      <div className="rounded-2xl bg-(--glass-3) p-1.5 backdrop-blur-sm">
        <div className="brand-glow-hover rounded-[10px] border border-(--glass-8) bg-(--bg-surface) p-6 transition-shadow duration-300">
          <p className="mb-4 text-sm leading-relaxed text-foreground/80">
            &ldquo;{quote}&rdquo;
          </p>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-accent)/20 text-xs font-bold text-(--brand-accent-text)">
              {initials}
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground">{name}</div>
              <div className="text-xs text-muted-foreground">
                {role} -{" "}
                <span className="text-xs text-muted-foreground">{company}</span>
              </div>
            </div>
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
  const containerRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);

  useEffect(() => {
    if (disabled) return;
    const el = ref.current;
    const container = containerRef.current;
    if (!el || !container) return;

    let animationId = 0;
    let cancelled = false;
    let isIntersecting = true;
    let isDocumentVisible = document.visibilityState !== "hidden";

    const canRun = () => !cancelled && isIntersecting && isDocumentVisible;

    const animate = () => {
      animationId = 0;
      if (!canRun()) return;
      offsetRef.current += speed;
      const halfHeight = el.scrollHeight / 2;
      if (offsetRef.current >= halfHeight) offsetRef.current = 0;
      el.style.transform = `translateY(-${offsetRef.current}px)`;
      start();
    };

    function start() {
      if (animationId || !canRun()) return;
      animationId = requestAnimationFrame(animate);
    }

    function stop() {
      if (!animationId) return;
      cancelAnimationFrame(animationId);
      animationId = 0;
    }

    function syncLoop() {
      if (canRun()) start();
      else stop();
    }

    const handleVisibilityChange = () => {
      isDocumentVisible = document.visibilityState !== "hidden";
      syncLoop();
    };

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      isIntersecting = false;
      observer = new IntersectionObserver(([entry]) => {
        isIntersecting = entry?.isIntersecting ?? false;
        syncLoop();
      });
      observer.observe(container);
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    syncLoop();

    return () => {
      cancelled = true;
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [speed, disabled]);

  const doubled = [...items, ...items];

  return (
    <div ref={containerRef} className="relative h-[600px] overflow-hidden">
      <div ref={ref}>
        {doubled.map((t, i) => (
          <TestimonialCard key={`${t.initials}-${i}`} {...t} />
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24"
        style={{ background: "linear-gradient(to bottom, var(--bg-deep), transparent)" }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{ background: "linear-gradient(to top, var(--bg-deep), transparent)" }}
      />
    </div>
  );
}

export function Testimonials() {
  const [paused, setPaused] = useState(false);
  const { motionEnabled } = useMotionPreference();
  // Defer motion-dependent DOM-shape decisions until after mount so SSR and
  // the first client render agree on the rendered tree (React #418 guard).
  // `useMotionPreference` reports `true` on the server and may report
  // `false` on the first client paint at mobile-width or reduced-motion;
  // branching the rendered JSX directly on that value produced an
  // `errors-in-console` failure in the Lighthouse audit. Treating motion as
  // "off" until mount keeps the static SSR markup as the source of truth,
  // and the marquee + pause control mount on the next commit if eligible.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration gate
  useEffect(() => setMounted(true), []);
  const motionActive = mounted && motionEnabled;

  const animationDisabled = !motionActive || paused;

  return (
    <section className="page-section relative overflow-hidden" style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
      <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(ellipse 80% 40% at 50% 50%, var(--brand-glow-whisper), transparent)" }} />

      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center animate-enter" style={{ marginBottom: "clamp(2rem, 4vh, 4rem)" }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            Loved by writing teams
          </p>
          <h2 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            The AI assistant teams actually keep using
          </h2>
          <p className="text-muted-foreground text-lg">
            From solo founders to enterprise content teams - {SITE_CONFIG.name} earns its place in the workflow.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">Sample testimonials. These people and companies are invented.</p>
        </div>

        {motionActive && (
          <div className="mb-4 hidden justify-end sm:flex">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? "Play testimonial wall" : "Pause testimonial wall"}
              className="inline-flex items-center gap-1.5 rounded-full border border-(--glass-10) bg-(--bg-surface) px-3 py-1.5 text-xs text-(--text-secondary) transition-colors hover:border-(--glass-20)"
            >
              {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
              {paused ? "Play" : "Pause"}
            </button>
          </div>
        )}

        <div className="space-y-4 sm:hidden">
          {TESTIMONIALS.slice(0, 6).map((t, i) => (
            <TestimonialCard key={`mobile-${t.initials}-${i}`} {...t} />
          ))}
        </div>

        {animationDisabled ? (
          <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <TestimonialCard key={`static-${t.initials}-${i}`} {...t} />
            ))}
          </div>
        ) : (
          <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            <MarqueeColumn items={COLUMNS[0]!} speed={0.5} />
            <MarqueeColumn items={COLUMNS[1]!} speed={0.6} />
            <div className="hidden lg:block">
              <MarqueeColumn items={COLUMNS[2]!} speed={0.4} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
