/* DEMO_CONTENT
 * Motif — Contact page.
 *
 * Fictional content below:
 *   - phone field uses the "[Your studio phone number]" placeholder
 *   - office location(s) come from OFFICES in src/lib/site.ts
 *   - capacity note ("Currently accepting projects") on the
 *     side panel is illustrative
 *
 * Replace all three before publishing.
 */

import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ContactForm } from "@/components/contact/contact-form";
import { CONTACT, OFFICES, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Start a conversation with ${SITE.name}: we take on a small number of projects each year.`,
};

const CONTACT_DETAILS: {
  icon: typeof Mail;
  label: string;
  value: string;
  href?: string;
}[] = [
  {
    icon: Mail,
    label: "New business",
    value: CONTACT.new,
    href: `mailto:${CONTACT.new}`,
  },
  {
    icon: Mail,
    label: "General enquiries",
    value: CONTACT.general,
    href: `mailto:${CONTACT.general}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+44 20 7946 0142",
  },
  {
    icon: MapPin,
    label: OFFICES[0].name,
    value: OFFICES[0].address,
  },
];

export default function ContactPage() {
  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
            {/* Left col */}
            <div className="lg:col-span-2 flex flex-col gap-10 text-center lg:text-left items-center lg:items-start">
              <div>
                <span
                  className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
                  style={{ letterSpacing: "var(--tracking-label)" }}
                >
                  Contact
                </span>
                <h1
                  className="mt-3 font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
                  style={{
                    fontSize: "var(--fs-3xl)",
                    lineHeight: 0.95,
                    letterSpacing: "var(--tracking-display)",
                  }}
                >
                  Start a project.
                </h1>
                <p className="mt-5 text-[var(--text-secondary)] text-[length:var(--fs-md)] leading-relaxed">
                  We take on a small number of projects each year. Tell us what you&apos;re working on. We&apos;ll reply within one business day.
                </p>
              </div>

              {/* Contact details */}
              <ul className="flex flex-col gap-5 text-left" aria-label="Contact information">
                {CONTACT_DETAILS.map((item) => (
                  <li key={item.label} className="flex items-start gap-4">
                    <div
                      className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: "var(--accent-subtle)" }}
                      aria-hidden="true"
                    >
                      <item.icon size={16} style={{ color: "var(--accent-text)" }} />
                    </div>
                    <div>
                      <p
                        className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] font-medium uppercase mb-0.5"
                        style={{ letterSpacing: "var(--tracking-label)" }}
                      >
                        {item.label}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-[var(--text-primary)] text-[length:var(--fs-sm)] hover:text-[var(--accent-text)] transition-colors"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-[var(--text-primary)] text-[length:var(--fs-sm)]">
                          {item.value}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {/* Capacity note */}
              <div className="border border-[var(--accent-border)] bg-[var(--accent-subtle)] rounded-xl p-5">
                <p className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium mb-1">
                  Currently accepting projects
                </p>
                <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)]">
                  Our next available start date is next quarter. We&apos;re happy to discuss projects starting from that point onward.
                </p>
              </div>
            </div>

            {/* Right col — form */}
            <div className="lg:col-span-3">
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-7 md:p-10">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
