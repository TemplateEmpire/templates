/* DEMO_CONTENT — illustrative product-surface copy. Adjust the tile titles
   and descriptions to match your own deployment before launch. */
/* Server Component — static screenshots of the kit's three strongest
   in-product surfaces (provider scheduling, patient longitudinal timeline,
   clinical insights). Pulled into the homepage between ClinicalInsights
   and TestimonialsSection to tease the dashboard/portal breadth that's
   otherwise discoverable only via the route list. */
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Activity, HeartPulse } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

interface Tile {
  Icon: typeof CalendarDays;
  label: string;
  title: string;
  description: string;
  href: string;
  src: string;
  alt: string;
}

const TILES: Tile[] = [
  {
    Icon: CalendarDays,
    label: "Provider scheduling",
    title: "Real-time availability across departments",
    description: "Visual scheduling calendar with conflict detection, slot management, and patient self-booking links.",
    href: "/dashboard/scheduling/",
    src: "/calendar.png",
    alt: "Provider scheduling dashboard with weekly calendar grid",
  },
  {
    Icon: Activity,
    label: "Patient timeline",
    title: "Longitudinal patient record",
    description: "Visits, labs, medications, and vitals on one chronological spine. Click any entry for the full audit detail.",
    href: "/portal/health-timeline/",
    src: "/patient-timeline.png",
    alt: "Patient longitudinal health timeline view",
  },
  {
    Icon: HeartPulse,
    label: "Clinical insights",
    title: "Patient vitals at a glance",
    description: "Heart rate, blood pressure, SpO2, and weight trends over 12 months for an individual patient record.",
    href: "/dashboard/health-metrics/",
    src: "/health-metrics.png",
    alt: "Health metrics dashboard with trend charts",
  },
];

export function DashboardTease() {
  return (
    <section
      className="relative bg-background overflow-hidden section-offscreen"
      style={{ paddingTop: "clamp(3rem, 8vh, 9rem)", paddingBottom: "clamp(3rem, 8vh, 9rem)" }}
      aria-labelledby="dashboard-tease-heading"
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 55% at 50% 50%, var(--glow-medium), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <RevealOnScroll
          variant="fade-up"
          className="mx-auto max-w-2xl text-center"
          style={{ marginBottom: "clamp(2.5rem, 6vh, 6rem)" }}
        >
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">
            See it in action
          </p>
          <h2
            id="dashboard-tease-heading"
            className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            The dashboard your team will live in
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Provider scheduling, patient timeline, and population vitals, all
            ready to wire up to your data.
          </p>
        </RevealOnScroll>

        {/* Tiles */}
        <div className="grid gap-6 md:grid-cols-3">
          {TILES.map((tile, index) => (
            <RevealOnScroll
              key={tile.href}
              variant="fade-up"
              delayMs={index * 120}
              className="flex"
            >
              <Link
                href={tile.href}
                className="group glass-card flex flex-1 flex-col overflow-hidden rounded-2xl transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <Image
                    src={tile.src}
                    alt={tile.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    <tile.Icon className="h-3 w-3" aria-hidden="true" />
                    {tile.label}
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-foreground">
                    {tile.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {tile.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Open
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>

        {/* CTA — only renders in demo mode. Production builds get the
            tiles above (which all link to real routes inside the kit). */}
        {IS_DEMO && (
          <RevealOnScroll
            variant="fade-up"
            delayMs={400}
            className="mt-12 text-center"
          >
            <Link
              href="/dashboard/"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
            >
              Try the live demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealOnScroll>
        )}
      </div>
    </section>
  );
}
