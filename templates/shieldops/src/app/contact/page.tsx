"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";
import { CheckCircle2, Mail, MapPin, Phone, Shield } from "lucide-react";
import { FormConsent } from "@/components/ui/form-consent";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

const SUBJECTS = [
  "General Inquiry",
  "Request a Demo",
  "Enterprise Pricing",
  "Technical Support",
  "Partnership Opportunity",
  "Careers",
  "Security / Vulnerability Disclosure",
  "Other",
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    submitTimerRef.current = setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1200);
  }

  const inputClass =
    "h-11 w-full rounded-lg border border-border bg-surface-1 px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]";

  const labelClass = "mb-1.5 block text-xs font-medium text-foreground";

  return (
    <>
      <SiteHeader />

      <main id="main-content" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10 text-center">
            <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Get in touch
            </h1>
            <p className="text-muted-foreground">
              Whether you&apos;re evaluating {SITE_CONFIG.name} or need support, we&apos;re here to help.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
            {/* ── Contact form ──────────────────────────────────────── */}
            <div className="rounded-xl border border-border bg-surface-1 p-8">
              {success ? (
                /* Entry animation: CSS-first .animate-scale-in (see
                   globals.css). Previously MotionDiv — pure declarative
                   entry, no runtime state. */
                <div
                  role="status"
                  aria-live="polite"
                  className="animate-scale-in flex flex-col items-center py-12 text-center"
                >
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-safe/10 border border-safe/30">
                    <CheckCircle2 className="h-8 w-8 text-safe" aria-hidden="true" />
                  </div>
                  <h2 className="mb-2 text-xl font-bold">
                    Message received!
                  </h2>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    A member of our team will be in touch within one business day.
                    For urgent security issues, email{" "}
                    <a
                      href={`mailto:${SITE_CONFIG.email.security}`}
                      className="text-primary underline"
                    >
                      {SITE_CONFIG.email.security}
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="text-lg font-semibold">Send us a message</h2>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className={labelClass}>Full Name</label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Smith"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className={labelClass}>Email address</label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jane@company.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-company" className={labelClass}>Company</label>
                      <input
                        id="contact-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Acme Corp"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className={labelClass}>Subject</label>
                      <select
                        id="contact-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        aria-label="Subject"
                        className={cn(inputClass, "appearance-none")}
                      >
                        <option value="">Select&hellip;</option>
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className={labelClass}>Message</label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us how we can help..."
                      className="w-full resize-none rounded-lg border border-border bg-surface-1 px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={cn(
                      "flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-accent)]",
                      "text-sm font-semibold text-[var(--brand-accent-foreground)]",
                      "transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]",
                      "disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    {isLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--brand-accent-foreground)]/30 border-t-[var(--brand-accent-foreground)]" aria-hidden="true" />
                        Sending&hellip;
                      </>
                    ) : (
                      "Send message"
                    )}
                  </button>

                  <FormConsent purpose="to respond to your enquiry" />
                </form>
              )}
            </div>

            {/* ── Contact info sidebar ──────────────────────────────── */}
            <div className="space-y-5">
              {/* Schedule demo */}
              <div className="rounded-xl border border-primary/20 bg-primary/[0.06] p-6">
                <h2 className="mb-2 font-semibold text-base">Request a demo</h2>
                <p className="mb-4 text-sm text-muted-foreground">
                  See {SITE_CONFIG.name} in action with a 30-minute live demo tailored to
                  your security stack and compliance requirements.
                </p>
                <Link
                  href="/register/"
                  className="flex h-11 items-center justify-center rounded-lg bg-[var(--brand-accent)] text-sm font-semibold text-[var(--brand-accent-foreground)] transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]"
                >
                  Book a demo
                </Link>
              </div>

              {/* Contact details */}
              <div className="rounded-xl border border-border bg-surface-1 p-6 space-y-4">
                <h2 className="font-semibold text-base">Contact details</h2>

                <a
                  href={`mailto:${SITE_CONFIG.email.sales}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {SITE_CONFIG.email.sales}
                </a>
                <a
                  href={`mailto:${SITE_CONFIG.email.support}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {SITE_CONFIG.email.support}
                </a>
                <a
                  href={`tel:${SITE_CONFIG.contact.phone.replace(/\D/g, "")}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {SITE_CONFIG.contact.phone}
                </a>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {SITE_CONFIG.contact.location}
                </div>
              </div>

              {/* Security note */}
              <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-1 p-5">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  For responsible vulnerability disclosure, contact our Security
                  team at{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email.security}`}
                    className="text-primary underline"
                  >
                    {SITE_CONFIG.email.security}
                  </a>
                  . We follow a 90-day coordinated disclosure policy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
