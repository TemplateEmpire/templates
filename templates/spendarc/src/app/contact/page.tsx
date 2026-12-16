"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_CONFIG } from "@/config/site";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-20">
        {/* Hero */}
        <section className="border-b border-border py-16 text-center">
          <h1 className="text-4xl font-bold text-foreground">Talk to sales</h1>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
            Our team of fintech experts will walk you through how {SITE_CONFIG.name} can cut your month-end close time in half.
          </p>
        </section>

        <section className="mx-auto grid max-w-5xl grid-cols-1 gap-12 px-4 py-16 lg:grid-cols-2">
          {/* Contact info */}
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-foreground">Contact information</h2>
              <p className="mt-2 text-sm text-muted-foreground">Reach out through any channel.</p>
            </div>
            <ul className="space-y-5">
              {/* DEMO_CONTENT: phone and address flow from SITE_CONFIG so a
                  developer who edits site.ts updates this surface automatically.
                  Hardcoding the address here previously bypassed
                  SITE_CONFIG.legalEntity.registeredAddress (which uses the
                  obvious-fake "REPLACE WITH ..." placeholder pattern). */}
              {[
                { icon: Mail, label: "Email", value: SITE_CONFIG.email.sales },
                { icon: Phone, label: "Phone", value: SITE_CONFIG.contact.phone },
                {
                  icon: MapPin,
                  label: "Address",
                  value: SITE_CONFIG.legalEntity.registeredAddress,
                },
              ].map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <item.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className="whitespace-pre-line text-sm font-medium text-foreground">{item.value}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Form */}
          <div>
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--credit)_15%,transparent)]">
                  <CheckCircle2 className="h-7 w-7 text-[var(--credit)]" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Message sent</h3>
                <p className="text-sm text-muted-foreground">
                  We&apos;ll get back to you within one business day.
                </p>
              </div>
            ) : (
              <form
                className="space-y-5 rounded-xl border border-border bg-card p-6"
                onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
              >
                {/* WCAG SC 1.3.1 / 4.1.2 / 3.3.2 — every input is paired with
                    its label via htmlFor / id so screen readers announce the
                    field correctly. */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-firstName">First name</Label>
                    <Input id="contact-firstName" placeholder="Alex" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-lastName">Last name</Label>
                    <Input id="contact-lastName" placeholder="Rivera" required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email">Work email</Label>
                  <Input id="contact-email" type="email" placeholder="you@company.com" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-company">Company</Label>
                  <Input id="contact-company" placeholder="Acme Corp" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-teamSize">Team size</Label>
                  <select id="contact-teamSize" className="flex h-9 w-full rounded-md border border-border bg-input px-3 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <option value="">Select size</option>
                    <option>1–10</option>
                    <option>11–50</option>
                    <option>51–200</option>
                    <option>200+</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-message">Message</Label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    placeholder="Tell us about your current spend management challenges..."
                    className="flex w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <Button type="submit" className="w-full">Send message</Button>
              </form>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
