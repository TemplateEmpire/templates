/* DEMO_CONTENT
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import { Mail, MessageSquare, MapPin, Phone, Clock, Send, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

const CONTACT_METHODS = [
  {
    icon: Mail,
    title: "Email us",
    description: "Replies within one business day.",
    value: SITE_CONFIG.contact.email,
    href: `mailto:${SITE_CONFIG.contact.email}`,
  },
  {
    icon: MessageSquare,
    title: "Live chat",
    description: "Mon–Fri during European hours for quick questions.",
    value: "Start a conversation",
    href: "#",
  },
  {
    icon: Phone,
    title: "Phone support",
    description: "Manager and Enterprise plans get a direct support line.",
    value: "+44 20 7946 0123",
    href: "tel:+442079460123",
  },
  {
    icon: MapPin,
    title: "Sales / demos",
    description: "Book a 30-minute walkthrough tailored to your portfolio.",
    value: `${SITE_CONFIG.contact.sales}`,
    href: `mailto:${SITE_CONFIG.contact.sales}`,
  },
];

const FAQ_QUICK = [
  {
    q: "How quickly will I get a response?",
    a: "Host plan: 24h. Manager: 4h. Enterprise: <1h with a named CSM.",
  },
  {
    q: "Can I schedule a product demo?",
    a: `Yes, pick a slot via the form below or email ${SITE_CONFIG.contact.sales}. Demos run ~30 minutes and are tailored to your portfolio shape.`,
  },
  {
    q: "Do you support 25+ properties?",
    a: "Yes, Manager fits up to 25, Enterprise removes the cap. We can run a structured migration from another PMS or build out from scratch.",
  },
  {
    q: "Where is my data stored?",
    a: "EU operators: Frankfurt by default. US operators: us-east-1. Enterprise plans choose their own region. Encrypted at rest (AES-256), in transit (TLS 1.3).",
  },
];

type QueryType = "general" | "demo" | "migration" | "enterprise" | "press";

export default function ContactPage() {
  const [formState, setFormState] = useState<"idle" | "loading" | "success">("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [propertyCount, setPropertyCount] = useState("1-5");
  const [queryType, setQueryType] = useState<QueryType>("general");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setFormState("loading");
    setTimeout(() => setFormState("success"), 1500);
  };

  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-[var(--bg-deep)]">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.6, 0.4]} intensity={0.10} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-[var(--brand-accent)]/5 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
            Contact
          </p>
          <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-6xl">
            Talk to a host who&apos;s used the platform
          </h1>
          <p className="text-lg text-[var(--text-secondary)]">
            Demos, migration questions, multi-region pricing. We&apos;ll match you to someone who&apos;s
            run a portfolio shaped like yours.
          </p>
        </div>
      </section>

      {/* Contact Methods Grid */}
      <section className="px-6 pb-16">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_METHODS.map((method, i) => (
            <a
              key={method.title}
              href={method.href}
              className="group rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6 transition-all hover:border-[var(--brand-accent)]/30 hover:shadow-[0_0_30px_var(--brand-glow)] animate-enter"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-accent)]/10">
                <method.icon className="h-5 w-5 text-[var(--brand-accent)]" />
              </div>
              <h2 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">{method.title}</h2>
              <p className="mb-3 text-xs leading-relaxed text-[var(--text-tertiary)]">{method.description}</p>
              <span className="flex items-center gap-1 text-sm font-medium text-[var(--brand-accent-text)] group-hover:gap-2 transition-all">
                {method.value} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Contact Form + Quick FAQ */}
      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-5">
          {/* Form */}
          <div className="lg:col-span-3">
            <h2 className="mb-2 font-display text-2xl font-normal tracking-tight md:text-3xl">Send us a message</h2>
            <p className="mb-8 text-sm text-[var(--text-secondary)]">
              Fill out the form and a member of the team will reply within one business day. The more
              specific the better, portfolio size, current PMS, channel mix all help us match you to
              the right person.
            </p>

            {formState === "success" ? (
              // WCAG 2.2 SC 4.1.3 Status Messages — role="status" with implicit
              // aria-live="polite" announces submission success to assistive tech.
              <div role="status" className="flex flex-col items-center rounded-2xl border border-[var(--severity-success)]/20 bg-[var(--severity-success)]/5 p-12 text-center">
                <CheckCircle2 className="mb-4 h-12 w-12 text-[var(--severity-success)]" />
                <h3 className="mb-2 text-xl font-semibold text-[var(--text-primary)]">Message sent</h3>
                <p className="mb-6 text-sm text-[var(--text-secondary)]">
                  We&apos;ve received your message and will respond within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFormState("idle");
                    setName("");
                    setEmail("");
                    setCompany("");
                    setMessage("");
                  }}
                  className="rounded-xl bg-[var(--brand-accent)] px-6 py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Smith"
                      className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                      Work email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@portfolio.example"
                      className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-company" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                      Company / portfolio name
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Quinta Group"
                      className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-properties" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                      Properties
                    </label>
                    <select
                      id="contact-properties"
                      value={propertyCount}
                      onChange={(e) => setPropertyCount(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                    >
                      <option value="1">1</option>
                      <option value="1-5">1–5</option>
                      <option value="6-25">6–25</option>
                      <option value="26-100">26–100</option>
                      <option value="100+">100+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-query" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    What can we help with?
                  </label>
                  <select
                    id="contact-query"
                    value={queryType}
                    onChange={(e) => setQueryType(e.target.value as QueryType)}
                    className="w-full rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)]"
                  >
                    <option value="general">General enquiry</option>
                    <option value="demo">Book a demo</option>
                    <option value="migration">Migrate from another PMS</option>
                    <option value="enterprise">Enterprise pricing / SLA</option>
                    <option value="press">Press / media</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-[var(--text-secondary)]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Current PMS, channel mix, anything specific you'd like covered..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formState === "loading"}
                  className="flex items-center gap-2 rounded-xl bg-[var(--brand-accent)] px-6 py-3 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)] disabled:opacity-70"
                >
                  {formState === "loading" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> Send message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Sidebar: Office hours + Quick FAQ */}
          <div className="space-y-8 lg:col-span-2">
            <div className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6">
              <h2 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Support hours</h2>
              <div className="space-y-2 text-xs text-[var(--text-tertiary)]">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" />
                  Mon–Fri · 08:00–20:00 CET
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" />
                  Sat · 09:00–14:00 CET
                </div>
                <p className="pt-2 text-[11px] leading-relaxed">
                  Enterprise plans include 24/7 incident coverage with a named on-call rota.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6">
              <h2 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Quick answers</h2>
              <div className="space-y-4">
                {FAQ_QUICK.map((item) => (
                  <div key={item.q}>
                    <p className="mb-1 text-sm font-medium text-[var(--text-primary)]">{item.q}</p>
                    <p className="text-xs leading-relaxed text-[var(--text-tertiary)]">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
