/* DEMO_CONTENT
 * Solutions page for Tendholt — Service Business CRM.
 * Four use-case verticals: Fitness, Beauty, Pet, Home Services.
 * Replace copy and testimonials with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
import Link from "next/link";
import { ArrowRight, Dumbbell, Scissors, PawPrint, Home } from "lucide-react";
import { Star } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Tendholt is built for fitness coaches, beauty studios, pet service providers, and home service businesses. Find your vertical.",
};

const VERTICALS = [
  {
    icon: Dumbbell,
    title: "Fitness & Wellness",
    tagline: "More clients in the gym. Less time on the phone.",
    description:
      "Personal trainers, yoga instructors, and wellness coaches use Tendholt to manage class bookings, one-to-one sessions, and recurring packages, all from a single calendar.",
    features: [
      "Recurring session packages",
      "Class size limits",
      "Session notes per client",
      "Progress tracking notes",
      "Automated booking reminders",
    ],
    testimonial: {
      quote:
        "I used to spend Sunday evenings confirming PT slots over WhatsApp. Now clients book themselves and I get the confirmation. Game-changer.",
      name: "Marcus T.",
      role: "Personal trainer · Manchester",
    },
    color: "5E9E64",
    href: "/register/",
  },
  {
    icon: Scissors,
    title: "Beauty & Grooming",
    tagline: "Your chair is always full. Your admin is empty.",
    description:
      "Hair stylists, beauty therapists, nail technicians, and barbers rely on Tendholt to handle bookings, deposits, and the review reputation that drives new walk-ins.",
    features: [
      "Service catalogue with durations",
      "Deposit collection at booking",
      "Loyalty badges for regulars",
      "Google review aggregation",
      "Staff calendar management",
    ],
    testimonial: {
      quote:
        "My clients love the self-booking link. And the loyalty badges? They go wild for Gold status. It genuinely brings them back.",
      name: "Aisha K.",
      role: "Hair stylist · Birmingham",
    },
    color: "72B878",
    href: "/register/",
  },
  {
    icon: PawPrint,
    title: "Pet Services",
    tagline: "Four paws, zero scheduling headaches.",
    description:
      "Dog groomers, pet sitters, and dog walkers use Tendholt to manage recurring weekly slots, pet profiles, and the reviews that win new furry clients in the neighbourhood.",
    features: [
      "Recurring weekly slot booking",
      "Per-pet service notes",
      "Pickup and drop-off timing",
      "Automated reminders",
      "Star rating tracking",
    ],
    testimonial: {
      quote:
        "I groom 8 dogs a day and used to run it on a physical diary. Switching to Tendholt took an afternoon and I've never looked back.",
      name: "Tom F.",
      role: "Dog groomer · Bristol",
    },
    color: "8FC78F",
    href: "/register/",
  },
  {
    icon: Home,
    title: "Home Services",
    tagline: "Run your round. Grow your reputation.",
    description:
      "Cleaners, gardeners, handypeople, and tutors use Tendholt to manage recurring bookings, track outstanding payments, and build the review profile that wins new neighbourhoods.",
    features: [
      "Recurring route booking",
      "Outstanding payment tracker",
      "Per-address service notes",
      "Invoice and receipt sending",
      "Neighbourhood review clusters",
    ],
    testimonial: {
      quote:
        "Chasing invoices was killing me. Tendholt sends the payment link automatically after every clean. My cash flow doubled in two months.",
      name: "Nina B.",
      role: "Home cleaner · Edinburgh",
    },
    color: "60A668",
    href: "/register/",
  },
] as const;

export default function SolutionsPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-32 pb-16">
        {/* Dark-mode ambient glow */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 hidden dark:block"
          aria-hidden="true"
        >
          <AmbientGlow centre={[0.5, 0.3]} radius={[0.7, 0.5]} intensity={0.13} />
        </div>
        {/* Light-mode tint */}
        <div
          className="dark:hidden pointer-events-none absolute inset-0 -z-10"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 50% at 50% 20%, var(--brand-glow-soft) 0%, transparent 70%)",
          }}
        />

        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Solutions by vertical
          </p>
          <h1 className="mb-5 font-display text-4xl font-semibold tracking-tight text-(--text-primary) md:text-5xl">
            Built for your kind of business
          </h1>
          <p className="mx-auto max-w-xl text-lg text-(--text-secondary)">
            Whether you&apos;re a personal trainer, beauty therapist, dog groomer, or home cleaner, Tendholt is designed for the way you actually work.
          </p>
        </div>
      </section>

      {/* Vertical cards */}
      <div className="mx-auto max-w-6xl space-y-16 px-6 pb-24">
        {VERTICALS.map((vertical, i) => (
          <section
            key={vertical.title}
            className={`grid items-start gap-10 rounded-2xl border border-tint/8 bg-(--bg-elevated) p-8 md:grid-cols-2 lg:p-10 ${
              i % 2 !== 0 ? "md:[&>:first-child]:order-2" : ""
            }`}
            aria-labelledby={`vertical-${i}-heading`}
          >
            {/* Copy */}
            <div className="flex flex-col gap-4">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ backgroundColor: `#${vertical.color}18` }}
              >
                <vertical.icon
                  aria-hidden="true"
                  className="h-6 w-6"
                  style={{ color: `#${vertical.color}` }}
                />
              </div>
              <p className="text-sm font-semibold text-(--brand-accent-text)">{vertical.tagline}</p>
              <h2
                id={`vertical-${i}-heading`}
                className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl"
              >
                {vertical.title}
              </h2>
              <p className="text-(--text-secondary) leading-relaxed">{vertical.description}</p>

              <ul className="mt-1 space-y-2">
                {vertical.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-(--text-secondary)"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: `#${vertical.color}` }}
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href={vertical.href}
                className="mt-2 inline-flex w-fit items-center gap-2 rounded-xl border border-tint/12 px-5 py-2.5 text-sm font-semibold text-(--text-primary) transition-colors hover:border-tint/25 hover:bg-tint/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
              >
                Start free for {vertical.title.split(" ")[0]}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Testimonial */}
            <div
              className="flex flex-col justify-between gap-4 rounded-xl p-6"
              style={{ backgroundColor: `#${vertical.color}0A`, borderWidth: "1px", borderStyle: "solid", borderColor: `#${vertical.color}25` }}
            >
              <div>
                <div className="mb-3 flex gap-0.5" aria-label="5 out of 5 stars" role="img">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      aria-hidden="true"
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <blockquote className="text-sm leading-relaxed text-(--text-primary)">
                  &ldquo;{vertical.testimonial.quote}&rdquo;
                </blockquote>
              </div>
              <footer className="flex items-center gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[oklch(0.16_0.03_130)]"
                  style={{ backgroundColor: `#${vertical.color}` }}
                  aria-hidden="true"
                >
                  {vertical.testimonial.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold text-(--text-primary)">
                    {vertical.testimonial.name}
                  </p>
                  <p className="text-xs text-(--text-tertiary)">{vertical.testimonial.role}</p>
                </div>
              </footer>
            </div>
          </section>
        ))}
      </div>

      {/* CTA strip */}
      <section className="px-6 pb-20" aria-label="Call to action">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 px-8 py-10 text-center shadow-[0_0_40px_var(--brand-glow)]">
          <h2 className="mb-3 font-display text-2xl font-semibold text-(--text-primary) md:text-3xl">
            Not sure if Tendholt fits your business?
          </h2>
          <p className="mb-7 text-(--text-secondary)">
            Start a free trial and you&apos;ll know in minutes. 14 days, no card required.
          </p>
          <Link
            href="/register/"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-(--brand-accent) px-7 text-sm font-semibold text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
          >
            Start free trial
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
