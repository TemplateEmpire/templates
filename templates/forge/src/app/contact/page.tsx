"use client";

import { Mail, MessageSquare, MapPin, ArrowRight } from "lucide-react";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { SITE_CONFIG } from "@/lib/site-config";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ContactForm } from "@/components/sections/contact-form";
import { ContactSidebar } from "@/components/sections/contact-sidebar";
/* DEMO_CONTENT */

type ContactMethod = {
  icon: typeof Mail;
  title: string;
  description: string;
  value: string;
  href?: string;
};

/* CUSTOMISE: replace placeholders with your real contact details */
const CONTACT_METHODS: ContactMethod[] = [
  {
    icon: Mail,
    title: "Email",
    description: "We reply within one business day on weekdays.",
    value: SITE_CONFIG.contact.email,
    href: `mailto:${SITE_CONFIG.contact.email}`,
  },
  {
    icon: MessageSquare,
    title: "Live chat",
    description: "Available Monday to Friday, 9am to 6pm UK time.",
    value: "Start a conversation",
  },
  {
    icon: MapPin,
    title: "Office",
    description: "Book time with the team at our London workspace.",
    value: "Schedule a visit",
  },
];

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <MotionSection
          variants={smoothStagger}
          initial="hidden"
          animate="visible"
          className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-3xl">
            <MotionDiv variants={smoothFadeUp}>
              <p className="font-mono text-xs text-[var(--brand-accent)]">{"// contact us"}</p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Get in touch</h1>
              <p className="mt-5 text-lg leading-relaxed text-[var(--text-secondary)]">
                Have a question or want to get in touch? Reach out using any of the methods below.
              </p>
            </MotionDiv>
          </div>
        </MotionSection>

        {/* Contact Methods Grid */}
        <section className="border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8">
          <MotionDiv
            variants={smoothStagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {CONTACT_METHODS.map((method) => (
              <MotionDiv key={method.title} variants={smoothFadeUp}>
                {method.href ? (
                  <a
                    href={method.href}
                    className="group flex h-full flex-col rounded-lg border border-[var(--border-primary)] bg-[var(--bg-base)] p-6 transition-colors hover:border-[var(--brand-accent)]"
                  >
                    <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-accent)]/10">
                      <method.icon className="h-4.5 w-4.5 text-[var(--brand-accent)]" />
                    </div>
                    <h3 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">{method.title}</h3>
                    <p className="mb-3 flex-1 text-xs leading-relaxed text-[var(--text-tertiary)]">{method.description}</p>
                    <span className="flex items-center gap-1 text-sm font-medium text-[var(--brand-accent)] transition-all group-hover:gap-2">
                      {method.value} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </a>
                ) : (
                  <div className="flex h-full flex-col rounded-lg border border-[var(--border-primary)] bg-[var(--bg-base)] p-6">
                    <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-accent)]/10">
                      <method.icon className="h-4.5 w-4.5 text-[var(--brand-accent)]" />
                    </div>
                    <h3 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">{method.title}</h3>
                    <p className="mb-3 flex-1 text-xs leading-relaxed text-[var(--text-tertiary)]">{method.description}</p>
                    <span className="flex items-center gap-1 text-sm font-medium text-[var(--text-secondary)]">{method.value}</span>
                    <p className="mt-2 text-[10px] text-[var(--text-tertiary)]">Available on Pro and Enterprise plans</p>
                  </div>
                )}
              </MotionDiv>
            ))}
          </MotionDiv>
        </section>

        {/* Contact Form + Quick FAQ */}
        <section className="bg-[var(--bg-base)] px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-5">
            <ContactForm />
            <ContactSidebar />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
