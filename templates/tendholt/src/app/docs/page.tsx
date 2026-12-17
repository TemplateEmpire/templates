/* DEMO_CONTENT
 * Help-centre / docs hub for Tendholt — Service Business CRM.
 * Replace section copy and links with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CreditCard,
  LifeBuoy,
  MessageSquare,
  Shield,
  Users,
  Zap,
  ArrowRight,
} from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

const SECTIONS = [
  {
    icon: Zap,
    title: "Quick start",
    description: "Take your first booking in under 30 minutes: services, hours, payments, share link.",
    href: "/blog/setting-up-your-booking-page/",
    badge: "Start here",
  },
  {
    icon: Calendar,
    title: "Booking page",
    description: "Configure services, set availability windows, and customise your self-booking page.",
    href: "/blog/setting-up-your-booking-page/",
    badge: null,
  },
  {
    icon: CreditCard,
    title: "Payments & deposits",
    description: "Connect Stripe, take deposits on first-time bookings, accept tips and process refunds.",
    href: "/blog/",
    badge: null,
  },
  {
    icon: Users,
    title: "Clients & loyalty",
    description: "Profiles, visit history, notes, and Bronze / Silver / Gold tiers that update automatically.",
    href: "/blog/loyalty-tiers-for-small-businesses/",
    badge: null,
  },
  {
    icon: MessageSquare,
    title: "Reminders & reviews",
    description: "Email and SMS reminders, plus Google and Facebook review aggregation in one feed.",
    href: "/blog/how-to-reduce-no-shows/",
    badge: null,
  },
  {
    icon: Shield,
    title: "Security & data",
    description: "Encryption, data residency, GDPR rights, and how we protect your client list.",
    href: "/security/",
    badge: null,
  },
  {
    icon: BookOpen,
    title: "Articles & guides",
    description: "Tactics, walk-throughs, and customer stories from independent service businesses.",
    href: "/blog/",
    badge: null,
  },
  {
    icon: LifeBuoy,
    title: "Support",
    description: "Can't find what you need? We respond to every email within one business day.",
    href: "/contact/",
    badge: null,
  },
];

const POPULAR_GUIDES = [
  { title: "Cut no-shows by 40%", tag: "Tactic", href: "/blog/how-to-reduce-no-shows/" },
  { title: "From WhatsApp to Tendholt", tag: "Story", href: "/blog/from-whatsapp-to-tendholt/" },
  { title: "Setting up your booking page", tag: "Tutorial", href: "/blog/setting-up-your-booking-page/" },
];

export default function DocsPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Help centre
          </p>
          <h1 className="mb-5 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Everything you need<br />to run your business on {SITE_CONFIG.name}
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            Setup walk-throughs, payment guides, and tactics from independent service businesses already on Tendholt.
          </p>
        </div>
      </section>

      <section className="px-6 pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Popular guides
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {POPULAR_GUIDES.map((guide, i) => (
              <Link
                key={guide.title}
                href={guide.href}
                className="group flex flex-col rounded-xl border border-tint/8 bg-(--bg-surface) p-4 transition-colors hover:border-(--brand-accent)/30 animate-enter"
                style={{ animationDelay: `${i * 0.06 + 0.1}s` }}
              >
                <span className="mb-2 w-fit rounded-full bg-(--brand-accent)/10 px-2 py-0.5 text-xs font-medium text-(--brand-accent-text)">
                  {guide.tag}
                </span>
                <span className="text-sm font-medium text-(--text-primary)">{guide.title}</span>
                <span className="mt-2 flex items-center gap-1 text-xs text-(--text-tertiary) group-hover:text-(--brand-accent-text)">
                  Read guide <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl grid gap-3 sm:grid-cols-2">
          {SECTIONS.map((section, i) => (
            <Link
              key={section.title}
              href={section.href}
              className="group flex h-full flex-col rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 transition-colors hover:border-(--brand-accent)/30 animate-enter"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                  <section.icon className="h-4.5 w-4.5 text-(--brand-accent-text)" />
                </div>
                {section.badge && (
                  <span className="rounded-full bg-(--brand-accent)/10 px-2 py-0.5 text-xs font-medium text-(--brand-accent-text)">
                    {section.badge}
                  </span>
                )}
              </div>
              <p className="mb-1 text-sm font-semibold text-(--text-primary)">{section.title}</p>
              <p className="flex-1 text-sm text-(--text-secondary) leading-relaxed">{section.description}</p>
              <div className="mt-4 flex items-center gap-1 text-xs font-medium text-(--text-tertiary) transition-colors group-hover:text-(--brand-accent-text)">
                Read more <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mx-auto mt-4 max-w-3xl rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 text-center">
          <p className="text-sm text-(--text-secondary)">
            Can&apos;t find what you need?{" "}
            <Link
              href="/contact/"
              className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2 hover:text-(--brand-accent-hover)"
            >
              Reach our team
            </Link>
            {" "}: we respond within one business day.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
