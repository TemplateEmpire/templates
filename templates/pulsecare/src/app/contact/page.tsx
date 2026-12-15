"use client";

/* "use client" remains because of the form-state useState. The Motion
   import previously used for a single success-state entry animation has
   been removed; the CSS `animate-scale-in` utility covers the same
   effect with zero JS. */
import { useEffect, useRef, useState } from "react";

import { CheckCircle2, Mail, MapPin, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

const ROLES = [
  "Physician / Clinician",
  "Practice Administrator",
  "Health IT Director",
  "Hospital Executive",
  "Patient",
  "Researcher",
  "Other",
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the success heading once the form submits so screen-reader
  // users hear the confirmation (the panel also announces via role="status").
  useEffect(() => {
    if (success) successHeadingRef.current?.focus();
  }, [success]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1200);
  }

  const inputClass =
    "h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring";

  const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6 text-center">
            <h1 className="mb-3 text-3xl font-bold text-foreground sm:text-4xl">
              Get in touch
            </h1>
            <p className="text-muted-foreground">
              Whether you&apos;re evaluating {SITE_CONFIG.name} or need support, we&apos;re here.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
            {/* ── Contact form ──────────────────────────────────────── */}
            <div className="rounded-2xl border border-border bg-card p-8">
              {success ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="animate-scale-in flex flex-col items-center py-12 text-center"
                >
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
                  </div>
                  <h2
                    ref={successHeadingRef}
                    tabIndex={-1}
                    className="mb-2 text-xl font-bold text-foreground focus:outline-none"
                  >
                    Message received!
                  </h2>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    A member of our team will be in touch within one business day.
                    For urgent support, email{" "}
                    <a
                      href={`mailto:${SITE_CONFIG.email.support}`}
                      className="text-primary underline"
                    >
                      {SITE_CONFIG.email.support}
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <h2 className="text-lg font-semibold text-foreground">Send us a message</h2>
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
                        placeholder="jane@hospital.org"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-org" className={labelClass}>Organization</label>
                      <input
                        id="contact-org"
                        type="text"
                        value={org}
                        onChange={(e) => setOrg(e.target.value)}
                        placeholder="Metro General Hospital"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-role" className={labelClass}>Your Role</label>
                      <select
                        id="contact-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className={cn(inputClass, "appearance-none")}
                      >
                        <option value="">Select…</option>
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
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
                      placeholder="Tell us how we can help…"
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={cn(
                      "flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary",
                      "text-sm font-semibold text-primary-foreground",
                      "transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    {isLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      "Send message"
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* ── Contact info sidebar ──────────────────────────────── */}
            <div className="space-y-5">
              {/* Schedule demo */}
              <div className="rounded-xl border border-border bg-primary/5 p-6">
                <h2 className="mb-2 font-semibold text-foreground text-base">Schedule a demo</h2>
                <p className="mb-4 text-sm text-muted-foreground">
                  See {SITE_CONFIG.name} in action with a 30-minute live demo tailored to your
                  specialty or care setting.
                </p>
                <a
                  href="/register/"
                  className="flex h-11 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Book a demo
                </a>
              </div>

              {/* Contact details */}
              <div className="rounded-xl border border-border bg-card p-6 space-y-4">
                <h2 className="font-semibold text-foreground text-base">Contact details</h2>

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
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  San Francisco, CA &amp; New York, NY
                </div>
              </div>

              {/* HIPAA note */}
              <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  For HIPAA compliance questions, contact our Privacy Officer at{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email.privacy}`}
                    className="text-primary underline"
                  >
                    {SITE_CONFIG.email.privacy}
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
