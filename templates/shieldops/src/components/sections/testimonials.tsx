import { Quote } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* DEMO_CONTENT: invented people and companies, labelled as samples on the page.
 * Replace them with real, approved quotes before you publish. */

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  initials: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote: "We replaced four point-products with one platform and reclaimed two FTEs of analyst time. The SOAR playbooks pay for the licence by themselves.",
    name: "Marcus Chen",
    role: "Director of Security Operations",
    company: "CipherNet",
    initials: "MC",
  },
  {
    quote: "The compliance evidence collection turned a 12-week SOC 2 prep into a 3-week sign-off. Auditors actually thanked us for the data quality.",
    name: "Priya Nair",
    role: "Head of GRC",
    company: "VaultCore",
    initials: "PN",
  },
  {
    quote: "First detection platform that gives my Tier 1 analysts the context they need without three pivot tools. Time-to-isolate is measured in seconds now.",
    name: "James Okafor",
    role: "VP Cybersecurity",
    company: "IntelFortress",
    initials: "JO",
  },
];

export function TestimonialsSection() {
  return (
    <section className="bg-background" style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Entry animation: <RevealOnScroll> — desktop gets MotionDiv whileInView,
            mobile keeps CSS .animate-fade-up to preserve Lighthouse mobile Perf. */}
        <RevealOnScroll variant="fade-up" className="text-center mb-12">
          <span className="badge-low text-xs rounded-full px-3 py-1 font-mono inline-block mb-4">
            Customer voices
          </span>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Trusted where it matters most
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">Sample testimonials. These people and companies are invented.</p>
        </RevealOnScroll>

        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            /* Entry animation: <RevealOnScroll> with staggered delayMs.
               Desktop → Motion whileInView; mobile → CSS .animate-fade-up. */
            <RevealOnScroll
              key={`${t.name}-${i}`}
              variant="fade-up"
              delayMs={i * 80}
              className="rounded-xl border border-border bg-surface-1 p-6 flex flex-col"
            >
              <Quote className="h-5 w-5 text-primary/60 mb-4" aria-hidden="true" />
              <blockquote className="text-sm leading-relaxed text-foreground/90 mb-5 flex-1">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <div className="flex items-center gap-3 pt-4 border-t border-border">
                <div className="h-9 w-9 rounded-full bg-surface-3 flex items-center justify-center text-xs font-semibold text-foreground shrink-0">
                  {t.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{t.name}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {t.role} · {t.company}
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
