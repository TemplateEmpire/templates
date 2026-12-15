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
    description: "General questions answered within 24 hours.",
    value: SITE_CONFIG.contact.email,
    href: `mailto:${SITE_CONFIG.contact.email}`,
  },
  {
    icon: MessageSquare,
    title: "Discord community",
    description: "Live chat with organisers, players, and the Rift team.",
    value: "Join Discord",
    href: SITE_CONFIG.social.discord,
  },
  {
    icon: Phone,
    title: "Pro League support",
    description: "Dedicated CSM line for circuit organisers.",
    value: "Talk to sales",
    href: "#",
  },
  {
    icon: MapPin,
    title: "Press & partnerships",
    description: "Media kit, sponsor deals, league partnerships.",
    value: "press@rift.example",
    href: "mailto:press@rift.example",
  },
];

const FAQ_QUICK = [
  { q: "How quickly will I get a response?",        a: "Community: 24h. Organiser: 4h on email + chat. Pro League: <1h with dedicated CSM." },
  { q: "Can I schedule a tournament walkthrough?",  a: `Yes, use the form below or email ${SITE_CONFIG.contact.email} and we'll demo the bracket engine + stream embed live.` },
  { q: "Do you onboard pro circuits directly?",     a: "Yes. Pro League customers get a dedicated CSM, custom contract, and white-label streaming setup support." },
  { q: "How do you handle dispute escalations?",    a: "Each match has a built-in dispute button. Commissioners get a full audit trail and can roll back, disqualify, or escalate to Rift if needed." },
];

export default function ContactPage() {
  const [formState, setFormState] = useState<"idle" | "loading" | "success">("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("general");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setFormState("loading");
    setTimeout(() => setFormState("success"), 1500);
  };

  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.6, 0.4]} intensity={0.10} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            Contact
          </p>
          <h1 className="mb-4 font-display text-4xl font-semibold tracking-tight md:text-6xl">
            Talk to the Rift team.
          </h1>
          <p className="text-lg text-(--text-secondary)">
            Walkthroughs for organisers, custom-format requests for league commissioners, partnership pitches for sponsors and casters. Or just say hi in our Discord.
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
              className="group rounded-2xl border border-white/8 bg-(--bg-surface) p-6 transition-all hover:border-(--brand-accent)/30 hover:shadow-[0_0_30px_var(--brand-glow)] animate-enter"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                <method.icon className="h-5 w-5 text-(--brand-accent)" />
              </div>
              <h2 className="mb-1 text-sm font-semibold text-(--text-primary)">{method.title}</h2>
              <p className="mb-3 text-xs leading-relaxed text-(--text-tertiary)">{method.description}</p>
              <span className="flex items-center gap-1 text-sm font-medium text-(--brand-accent-text) group-hover:gap-2 transition-all">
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
            <p className="mb-8 text-sm text-(--text-secondary)">
              Fill out the form and our team will get back to you within one business day.
            </p>

            {formState === "success" ? (
              // WCAG 2.2 SC 4.1.3 Status Messages — role="status" with implicit
              // aria-live="polite" announces submission success to assistive tech.
              <div role="status" className="flex flex-col items-center rounded-2xl border border-[var(--severity-success)]/20 bg-[var(--severity-success)]/5 p-12 text-center">
                <CheckCircle2 className="mb-4 h-12 w-12 text-[var(--severity-success)]" />
                <h3 className="mb-2 text-xl font-semibold text-(--text-primary)">Message sent!</h3>
                <p className="mb-6 text-sm text-(--text-secondary)">
                  We&apos;ve received your message and will respond within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => { setFormState("idle"); setName(""); setEmail(""); setMessage(""); }}
                  className="rounded-xl bg-(--brand-accent) px-6 py-2.5 text-sm font-medium text-(--bg-deep) transition-colors hover:bg-(--brand-accent-hover)"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Smith"
                      className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Email</label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@acme.com"
                      className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Subject</label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)"
                  >
                    <option value="general">General enquiry</option>
                    <option value="organiser">Organiser walkthrough</option>
                    <option value="proleague">Pro League / circuit pricing</option>
                    <option value="support">Technical support</option>
                    <option value="partnership">Partnership / Sponsor</option>
                    <option value="press">Press / Media</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Message</label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you need help with..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formState === "loading"}
                  className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-6 py-3 text-sm font-medium text-(--bg-deep) transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-70"
                >
                  {formState === "loading" ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="h-4 w-4" /> Send message</>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Sidebar: Quick FAQ */}
          <div className="space-y-8 lg:col-span-2">
            <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
              <h2 className="mb-4 text-sm font-semibold text-(--text-primary)">Office hours</h2>
              <div className="flex items-center gap-2 text-xs text-(--text-tertiary)">
                <Clock className="h-3.5 w-3.5" />
                Mon-Fri, 9:00 AM - 6:00 PM EST
              </div>
            </div>

            <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
              <h2 className="mb-4 text-sm font-semibold text-(--text-primary)">Quick answers</h2>
              <div className="space-y-4">
                {FAQ_QUICK.map((item) => (
                  <div key={item.q}>
                    <p className="mb-1 text-sm font-medium text-(--text-primary)">{item.q}</p>
                    <p className="text-xs leading-relaxed text-(--text-tertiary)">{item.a}</p>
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
