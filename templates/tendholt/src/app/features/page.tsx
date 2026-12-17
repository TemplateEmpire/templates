/* DEMO_CONTENT
 * Features page for Tendholt — Service Business CRM.
 * Replace copy and claims with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
import {
  Calendar,
  Clock,
  CreditCard,
  MessageSquare,
  Shield,
  Star,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Booking calendar, client profiles, payments, reviews, reminders: everything an independent service business needs in one place.",
};

const FEATURE_SECTIONS = [
  {
    id: "booking-calendar",
    icon: Calendar,
    headline: "Booking calendar that runs itself",
    sub: "Never miss a booking or double-book again.",
    description:
      "Give clients a real-time self-booking page that shows your live availability. Bookings appear instantly in your calendar, confirmation emails go out automatically, and reminders fire at the right moment, all without you lifting a finger.",
    points: [
      "Live availability: clients only see open slots",
      "Drag-to-reschedule inside your dashboard",
      "Day and week view toggling",
      "Unconfirmed booking flow with deposit holds",
      "Automatic confirmation and reminder emails",
      "Google Calendar two-way sync (Pro)",
    ],
  },
  {
    id: "client-profiles",
    icon: Users,
    headline: "Client profiles that tell the full story",
    sub: "Know every client like a regular.",
    description:
      "Every client gets a profile the moment they book. Visit history, notes, service preferences, loyalty tier, and lifetime spend, all visible at a glance. Greet regulars by name. Spot your best clients. Never forget a preference.",
    points: [
      "Full visit history timeline",
      "Notes and preference tags",
      "Loyalty tier badges (Bronze / Silver / Gold)",
      "Lifetime revenue per client",
      "Search and filter by service type",
      "One-tap rebook from their profile",
    ],
  },
  {
    id: "payments",
    icon: CreditCard,
    headline: "Payments without the awkwardness",
    sub: "Get paid at checkout, every time.",
    description:
      "Collect a deposit when clients book, take the full balance on the day, and accept tips with a single tap. Receipts go out automatically. Outstanding balances are flagged instantly. No chasing, no spreadsheets.",
    points: [
      "Card payments via Stripe",
      "Deposits at booking time",
      "Tip collection at checkout",
      "Automatic receipts",
      "Outstanding balance tracker",
      "Next-day payouts to your bank (Pro)",
    ],
  },
  {
    id: "reviews",
    icon: Star,
    headline: "Reviews pulled in, responded to, all in one place",
    sub: "Build your reputation without switching tabs.",
    description:
      "Tendholt aggregates your Google and Facebook reviews into a single feed. Respond directly, flag concerns for follow-up, and track your average rating over time. Never let a review go cold because you missed the notification.",
    points: [
      "Google and Facebook review aggregation",
      "Respond directly from Tendholt",
      "Star rating distribution chart",
      "Flag and report reviews",
      "Platform source badge on each review",
      "Rating trend over time",
    ],
  },
  {
    id: "reminders",
    icon: MessageSquare,
    headline: "Reminders that cut no-shows",
    sub: "−40% no-show rate on average.",
    description:
      "Automated email reminders fire 24 hours before and 1 hour before every appointment. Pro plans add SMS reminders, the single most effective tool for getting clients to show up. Set them once and forget they exist.",
    points: [
      "Automatic email reminders",
      "SMS reminders (Pro+)",
      "Customisable reminder timing",
      "Cancellation and rebook links included",
      "No-show deposit capture",
      "Unsubscribe managed automatically",
    ],
  },
  {
    id: "service-catalogue",
    icon: Zap,
    headline: "Service catalogue that upsells for you",
    sub: "Organise, price, and bundle in minutes.",
    description:
      "List every service you offer with its duration, price, and category. Create packages and bundles that clients can add during booking. Toggle services live or hidden instantly. No code, no waiting.",
    points: [
      "Unlimited services and categories",
      "Package bundles with combined pricing",
      "Active / hidden toggle per service",
      "Per-service staff assignment",
      "Online booking toggle per service",
      "Duration-based calendar blocking",
    ],
  },
] as const;

const TRUST_ITEMS = [
  { icon: Shield, title: "Private by default", description: "Export or delete a client record whenever you are asked to." },
  { icon: Clock, title: "Open all hours", description: "Clients can book at midnight while you are asleep." },
  { icon: Users, title: "Solo or studio", description: "Start alone and add staff calendars when you need them." },
] as const;

export default function FeaturesPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            {SITE_CONFIG.name} features
          </p>
          <h1 className="mb-5 font-display text-4xl font-semibold tracking-tight text-(--text-primary) md:text-5xl lg:text-6xl">
            Everything you need. Nothing you don&apos;t.
          </h1>
          <p className="mx-auto max-w-xl text-lg text-(--text-secondary)">
            From the first booking to the fifth-star review, Tendholt connects every part of running
            your service business.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/register/"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-(--brand-accent) px-7 text-sm font-semibold text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
            >
              Start free trial
            </Link>
            <Link
              href="/pricing/"
              className="inline-flex h-11 items-center rounded-xl border border-tint/12 px-7 text-sm font-semibold text-(--text-primary) transition-colors hover:border-tint/25 hover:bg-tint/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Feature sections — alternating layout */}
      <div className="mx-auto max-w-6xl space-y-24 px-6 pb-24">
        {FEATURE_SECTIONS.map((section, i) => (
          <section
            key={section.id}
            id={section.id}
            className={`grid items-center gap-12 md:grid-cols-2 ${
              i % 2 !== 0 ? "md:[&>:first-child]:order-2" : ""
            }`}
            aria-labelledby={`${section.id}-heading`}
          >
            {/* Copy */}
            <div className="flex flex-col gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                <section.icon aria-hidden="true" className="h-5.5 w-5.5 text-(--brand-accent-text)" />
              </div>
              <p className="text-sm font-semibold text-(--brand-accent-text)">{section.sub}</p>
              <h2
                id={`${section.id}-heading`}
                className="font-display text-3xl font-semibold tracking-tight text-(--text-primary) md:text-4xl"
              >
                {section.headline}
              </h2>
              <p className="text-(--text-secondary) leading-relaxed">{section.description}</p>
              <ul className="mt-2 space-y-2">
                {section.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-(--text-secondary)">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-(--brand-accent)"
                      aria-hidden="true"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {/* Visual placeholder */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-tint/8 bg-(--bg-elevated)">
              <div className="absolute inset-0 bg-gradient-to-br from-(--brand-accent)/8 to-transparent" />
              <div className="flex h-full items-center justify-center">
                <section.icon
                  aria-hidden="true"
                  className="h-20 w-20 text-(--brand-accent-text)/20"
                />
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Trust bar */}
      <section className="px-6 py-16" aria-label="Trust indicators">
        <ul className="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
          {TRUST_ITEMS.map((item) => (
            <li
              key={item.title}
              className="flex flex-col items-center gap-3 rounded-2xl border border-tint/8 bg-(--bg-elevated) p-6 text-center"
            >
              <item.icon aria-hidden="true" className="h-6 w-6 text-(--brand-accent-text)" />
              <h3 className="text-sm font-semibold text-(--text-primary)">{item.title}</h3>
              <p className="text-sm text-(--text-secondary)">{item.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <Footer />
    </main>
  );
}
