/* DEMO_CONTENT — phone / email / address are placeholders. Replace
 * via SITE.contact.* in src/lib/site.ts before publishing. */
import type { Metadata } from "next";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with the ${SITE.name} team. Sales enquiries, support, and partnerships.`,
};

export default function ContactPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-14">
            <Badge variant="blue" className="inline-flex mb-4">Contact</Badge>
            <h1 className="font-bold text-balance text-[var(--text-primary)] mb-4" style={{ fontSize: "var(--fs-5xl)" }}>
              Get in touch
            </h1>
            <p className="text-[var(--text-secondary)] max-w-xl mx-auto" style={{ fontSize: "var(--fs-lg)" }}>
              Questions about {SITE.name}? Our team is here to help.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Contact form */}
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8">
              <h2 className="font-semibold text-[var(--text-primary)] mb-6" style={{ fontSize: "var(--fs-xl)" }}>
                Send us a message
              </h2>
              <form className="space-y-5" action="#">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-first" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">First name</label>
                    <input id="contact-first" type="text" className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]" placeholder="Marcus" />
                  </div>
                  <div>
                    <label htmlFor="contact-last" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Last name</label>
                    <input id="contact-last" type="text" className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]" placeholder="Vogt" />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Work email</label>
                  <input id="contact-email" type="email" className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]" placeholder="name@example.com" />
                </div>
                <div>
                  <label htmlFor="contact-company" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Company</label>
                  <input id="contact-company" type="text" className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]" placeholder="Your company" />
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Message</label>
                  <textarea id="contact-message" rows={4} className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)] resize-none" placeholder="Tell us about your fleet..." />
                </div>
                <Button type="submit" className="w-full">Send message</Button>
              </form>
            </div>

            {/* Contact info */}
            <div className="space-y-6">
              {[
                { icon: Mail, title: "Email", detail: SITE.contact.email, sub: "We respond within 4 hours on business days." },
                { icon: Phone, title: "Phone", detail: SITE.contact.phone, sub: "Mon-Fri, 09:00-18:00 GMT" },
                { icon: MapPin, title: "Office", detail: SITE.legal.company, sub: SITE.contact.address },
                { icon: Clock, title: "Support hours", detail: "24/7 for Enterprise", sub: "Business hours for Growth plan" },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <div className="flex items-start gap-4">
                    <div className="size-10 rounded-lg bg-[var(--accent-subtle)] flex items-center justify-center flex-shrink-0">
                      <item.icon className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[var(--text-primary)] mb-0.5">{item.title}</h3>
                      <p className="text-sm text-[var(--text-primary)]">{item.detail}</p>
                      <p className="text-xs text-[var(--text-tertiary)] mt-1">{item.sub}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
