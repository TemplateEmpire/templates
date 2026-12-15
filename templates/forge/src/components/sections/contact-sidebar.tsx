import Link from "next/link";
import { Building2, Clock, Mail, Headphones, Zap } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp } from "@/lib/animations/smooth";

/* DEMO_CONTENT */

const OFFICES = [
  {
    city: "London",
    address: "123 Example Street, London",
    hours: "Mon-Fri, 9am-6pm UK",
  },
  {
    city: "San Francisco",
    address: "456 Sample Ave, Suite 100",
    hours: "Mon-Fri, 9am-5pm PT",
  },
] as const;

const SUPPORT_TIERS = [
  { label: "Standard", detail: "1 business day", icon: Mail },
  { label: "Priority", detail: "4 business hours", icon: Headphones },
  { label: "Dedicated", detail: "30 minute Sev-1 response", icon: Zap },
] as const;

const FAQS = [
  {
    question: "Can I talk to sales?",
    answer: "Yes. Enterprise calls are scheduled within one business day.",
  },
  {
    question: "Do you offer implementation help?",
    answer: "Pro and Enterprise teams can book onboarding support with a platform engineer.",
  },
  {
    question: "Where can I find technical docs?",
    answer: "The docs include SDK setup, webhook retries, API keys, and audit logging guides.",
  },
] as const;

export function ContactSidebar() {
  return (
    <MotionDiv variants={smoothFadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-6 lg:col-span-2">
      <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6">
        <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Offices</h3>
        <div className="space-y-4">
          {OFFICES.map((office) => (
            <div key={office.city} className="flex gap-3">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{office.city}</p>
                <p className="mt-1 text-xs text-[var(--text-tertiary)]">{office.address}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
                  <Clock className="h-3.5 w-3.5" />
                  {office.hours}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6">
        <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Response times</h3>
        <div className="space-y-2">
          {SUPPORT_TIERS.map((tier) => (
            <div key={tier.label} className="flex items-center justify-between rounded-md bg-[var(--bg-deep)] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <tier.icon className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                <span className="text-sm text-[var(--text-primary)]">{tier.label}</span>
              </div>
              <span className="text-sm text-[var(--text-tertiary)]">{tier.detail}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6">
        <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Common questions</h3>
        <div className="space-y-4">
          {FAQS.map((faq) => (
            <div key={faq.question}>
              <p className="text-sm font-medium text-[var(--text-primary)]">{faq.question}</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-tertiary)]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-[var(--text-tertiary)]">
        Looking for docs?{" "}
        <Link href="/docs/" className="text-[var(--brand-accent)] underline">
          Visit the documentation
        </Link>
      </p>
    </MotionDiv>
  );
}
