/* DEMO_CONTENT */
/*
 * Contact page helper components render demo support channels, office copy,
 * response targets, and a simulated contact form. Replace before publishing.
 */
"use client";

import { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Zap,
} from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { getRenderableUrl, SITE_CONFIG } from "@/lib/site-config";
import { useManagedTimeout } from "@/hooks";
import { FormConsent } from "@/components/ui/form-consent";

const CONTACT_METHODS = [
  { icon: Mail, title: "Support email", description: "Priority routing for product questions, billing help, and technical support requests.", value: SITE_CONFIG.contact.email, href: `mailto:${SITE_CONFIG.contact.email}` },
  { icon: MessageSquare, title: "Community workspace", description: "Join other writing teams sharing workflows, prompts, and launch checklists.", value: "Open community", href: getRenderableUrl(SITE_CONFIG.social.discord) },
  { icon: Phone, title: "Enterprise line", description: "Dedicated phone support for procurement, security review, and migration planning.", value: SITE_CONFIG.contact.phone, href: `tel:${SITE_CONFIG.contact.phone.replace(/[^+\d]/g, "")}` },
  { icon: MapPin, title: "Office visits", description: "Book an appointment with the success team for onboarding and executive briefings.", value: "Schedule a visit", href: `mailto:${SITE_CONFIG.contact.sales}?subject=Office%20visit` },
];

const FAQ_QUICK = [
  { q: "How quickly will I get a response?", a: `General support usually replies within ${SITE_CONFIG.supportSla.general}; sales within ${SITE_CONFIG.supportSla.sales}; enterprise accounts within ${SITE_CONFIG.supportSla.enterprise}.` },
  { q: "Can I schedule a product walkthrough?", a: `Yes. Use the form below or email ${SITE_CONFIG.contact.sales} and the success team will route you to the right specialist.` },
  { q: "Do you offer custom enterprise plans?", a: "Enterprise plans support custom security reviews, onboarding paths, data-retention terms, and volume pricing." },
  { q: "Where is my data stored?", a: "Regional data residency is available for EU and US workspaces, with subprocessor and retention details available during security review." },
];

export function ContactHero() {
  return (
    <section className="relative px-6 pt-32 pb-16">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.3]} radius={[0.6, 0.4]} intensity={0.10} />
        </div>
        <div className="dark:hidden absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />
      </div>
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Contact</p>
        <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-6xl">Get in touch</h1>
        <p className="text-lg text-(--text-secondary)">
          Have a question, need a demo, or want to discuss enterprise pricing? We&apos;d love to hear from you.
        </p>
      </div>
    </section>
  );
}

export function ContactMethodsGrid() {
  return (
    <section className="px-6 pb-16">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CONTACT_METHODS.map((method, i) => {
          const content = (
            <>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                <method.icon className="h-5 w-5 text-(--brand-accent-text)" />
              </div>
              <h2 className="mb-1 text-sm font-semibold text-(--text-primary)">{method.title}</h2>
              <p className="mb-3 text-xs leading-relaxed text-(--text-tertiary)">{method.description}</p>
              <span className="flex items-center gap-1 text-sm font-medium text-(--brand-accent-text) transition-all group-hover:gap-2">
                {method.value} {method.href && <ArrowRight className="h-3.5 w-3.5" />}
              </span>
            </>
          );
          const className = "group rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 transition-all hover:border-(--brand-accent)/30 hover:shadow-[0_0_30px_var(--brand-glow)] animate-enter";
          return method.href ? (
            <a
            key={method.title}
            href={method.href}
            className={className}
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            {content}
          </a>
          ) : (
            <div
              key={method.title}
              className={className}
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ContactFormSection() {
  const [formState, setFormState] = useState<"idle" | "loading" | "success">("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("general");
  const [message, setMessage] = useState("");
  const scheduleSubmitComplete = useManagedTimeout();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setFormState("loading");
    scheduleSubmitComplete(() => setFormState("success"), 1500);
  };

  return (
    <section className="px-6 py-20">
      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <h2 className="mb-2 font-display text-2xl font-normal tracking-tight md:text-3xl">Send us a message</h2>
          <p className="mb-8 text-sm text-(--text-secondary)">Tell us what you need and the right team will route your message.</p>
          {formState === "success" ? (
            <ContactSuccess onReset={() => { setFormState("idle"); setName(""); setEmail(""); setMessage(""); }} />
          ) : (
            <ContactForm
              formState={formState}
              name={name}
              email={email}
              subject={subject}
              message={message}
              onNameChange={setName}
              onEmailChange={setEmail}
              onSubjectChange={setSubject}
              onMessageChange={setMessage}
              onSubmit={handleSubmit}
            />
          )}
        </div>
        <ContactInfoSidebar />
      </div>
    </section>
  );
}

function ContactSuccess({ onReset }: { onReset: () => void }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center rounded-2xl border border-severity-success/20 bg-severity-success/5 p-12 text-center">
      <CheckCircle2 className="mb-4 h-12 w-12 text-severity-success" aria-hidden="true" />
      <h3 className="mb-2 text-xl font-semibold text-(--text-primary)">Message sent!</h3>
      <p className="mb-6 text-sm text-(--text-secondary)">Thanks - your message has been queued. We will reply using the contact details provided.</p>
      <button type="button" onClick={onReset} className="rounded-xl bg-(--brand-accent) px-6 py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
        Send another message
      </button>
    </div>
  );
}

function ContactForm({
  formState,
  name,
  email,
  subject,
  message,
  onNameChange,
  onEmailChange,
  onSubjectChange,
  onMessageChange,
  onSubmit,
}: {
  formState: "idle" | "loading" | "success";
  name: string;
  email: string;
  subject: string;
  message: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="contact-name" label="Name" value={name} onChange={onNameChange} placeholder="Your full name" autoComplete="name" />
        <TextField id="contact-email" label="Email" type="email" value={email} onChange={onEmailChange} placeholder="you@company.com" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Subject</label>
        <select id="contact-subject" value={subject} onChange={(e) => onSubjectChange(e.target.value)} className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)">
          <option value="general">General inquiry</option>
          <option value="sales">Sales / Enterprise pricing</option>
          <option value="support">Technical support</option>
          <option value="partnership">Partnership / Integration</option>
          <option value="press">Press / Media</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Message</label>
        <textarea id="contact-message" required rows={5} value={message} onChange={(e) => onMessageChange(e.target.value)} placeholder="Tell us what you need help with..." className="w-full resize-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)" />
      </div>
      <button type="submit" disabled={formState === "loading"} className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-6 py-3 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:cursor-not-allowed disabled:bg-(--text-tertiary) disabled:opacity-70 disabled:hover:bg-(--text-tertiary)">
        {formState === "loading" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <><Send className="h-4 w-4" /> Send message</>}
      </button>
      <FormConsent purpose="to respond to your enquiry" />
    </form>
  );
}

function TextField({ id, label, type = "text", value, onChange, placeholder, autoComplete }: { id: string; label: string; type?: string; value: string; onChange: (value: string) => void; placeholder: string; autoComplete: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-(--text-secondary)">{label}</label>
      <input id={id} type={type} autoComplete={autoComplete} required value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)" />
    </div>
  );
}

function ContactInfoSidebar() {
  return (
    <div className="space-y-8 lg:col-span-2">
      <OfficeCard />
      <SupportTargetsCard />
      <QuickAnswersCard />
    </div>
  );
}

function OfficeCard() {
  return (
    <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
      <h2 className="mb-4 text-sm font-semibold text-(--text-primary)">Regional offices</h2>
      <div className="space-y-4">
        {SITE_CONFIG.offices.map((office) => (
          <div key={office.city} className="flex gap-3">
            <Building2 className="h-4 w-4 shrink-0 text-(--brand-accent-text) mt-0.5" />
            <div>
              <p className="text-sm font-medium text-(--text-primary)">{office.city.split(",")[0]}</p>
              <p className="text-xs text-(--text-tertiary)">{office.address}<br />{office.city}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-(--text-tertiary)">
        <Clock className="h-3.5 w-3.5" />
        Office visits by appointment.
      </div>
    </div>
  );
}

function SupportTargetsCard() {
  return (
    <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
      <h2 className="mb-4 text-sm font-semibold text-(--text-primary)">Response targets</h2>
      <div className="space-y-3">
        {[
          { tier: "Free", time: "24h", icon: Mail },
          { tier: "Pro", time: "4h", icon: Headphones },
          { tier: "Enterprise", time: "1h", icon: Zap },
        ].map((t) => (
          <div key={t.tier} className="flex items-center justify-between rounded-xl bg-(--bg-elevated) px-4 py-2.5">
            <div className="flex items-center gap-2">
              <t.icon className="h-3.5 w-3.5 text-(--text-tertiary)" />
              <span className="text-sm text-(--text-primary)">{t.tier}</span>
            </div>
            <span className="text-sm font-medium text-(--brand-accent-text)">{t.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickAnswersCard() {
  return (
    <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6">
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
  );
}
