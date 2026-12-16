"use client";

import { Mail, MessageSquare, Building2 } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export default function ContactPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Contact
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Let&apos;s talk
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
            Whether you&apos;re evaluating {SITE.name} for your team or need help with an existing workspace, we&apos;re here.
          </p>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(2rem, 4vh, 5rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Contact form */}
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Send us a message</h2>
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Your name"
                    className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Message</label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    placeholder="How can we help?"
                    className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all resize-none"
                  />
                </div>
                <Button type="submit" className="w-full">Send message</Button>
              </form>
            </div>

            {/* Contact info */}
            <div className="flex flex-col gap-5">
              {[
                { icon: Mail, title: "General inquiries", detail: SITE.contact.email, sub: "We reply within 24 hours." },
                { icon: Building2, title: "Enterprise sales", detail: SITE.contact.sales, sub: "Custom pricing and onboarding." },
                { icon: MessageSquare, title: "Support", detail: SITE.contact.support, sub: "P0 issues: 4-hour SLA on Enterprise." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center text-[var(--brand-accent-text)] shrink-0">
                        <Icon size={18} strokeWidth={2} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-0.5">{item.title}</h3>
                        <p className="text-xs text-[var(--brand-accent-text)] mb-1">{item.detail}</p>
                        <p className="text-[10px] text-[var(--text-tertiary)]">{item.sub}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
