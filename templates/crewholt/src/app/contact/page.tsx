import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { PageEntrance } from "@/components/ui/page-entrance";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the Crewholt team. Sales, support, partnerships, and press enquiries.",
};

export default function ContactPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-10">
            <Badge variant="rose" className="mb-5">
              Contact
            </Badge>
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-4)" }}
            >
              Talk to our team
            </h1>
            <p className="mt-3 text-(--text-secondary)" style={{ fontSize: "var(--step-0)" }}>
              Whether you&apos;re evaluating Crewholt, need support, or want to
              partner with us, we&apos;d love to hear from you.
            </p>
          </PageEntrance>

          <div className="panel p-6">
            <form aria-label="Contact form" className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="c-first" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                    First name
                  </label>
                  <input
                    id="c-first"
                    type="text"
                    autoComplete="given-name"
                    placeholder="Jane"
                    className="w-full h-10 rounded-lg border border-(--border-strong) bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--brand-rose) focus:border-transparent transition-shadow"
                  />
                </div>
                <div>
                  <label htmlFor="c-last" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                    Last name
                  </label>
                  <input
                    id="c-last"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Smith"
                    className="w-full h-10 rounded-lg border border-(--border-strong) bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--brand-rose) focus:border-transparent transition-shadow"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-email" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                  Work email
                </label>
                <input
                  id="c-email"
                  type="email"
                  autoComplete="email"
                  placeholder="jane@company.com"
                  className="w-full h-10 rounded-lg border border-(--border-strong) bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--brand-rose) focus:border-transparent transition-shadow"
                />
              </div>

              <div>
                <label htmlFor="c-subject" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                  Subject
                </label>
                <select
                  id="c-subject"
                  className="w-full h-10 rounded-lg border border-(--border-strong) bg-(--bg-base) px-3 text-sm text-(--text-primary) focus:outline-none focus:ring-2 focus:ring-(--brand-rose) focus:border-transparent transition-shadow"
                >
                  <option value="sales">Sales enquiry</option>
                  <option value="support">Support</option>
                  <option value="partnerships">Partnerships</option>
                  <option value="press">Press</option>
                  <option value="careers">Careers</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="c-message" className="block text-sm font-medium text-(--text-primary) mb-1.5">
                  Message
                </label>
                <textarea
                  id="c-message"
                  rows={4}
                  placeholder="How can we help?"
                  className="w-full rounded-lg border border-(--border-strong) bg-(--bg-base) px-3 py-2 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--brand-rose) focus:border-transparent transition-shadow resize-none"
                />
              </div>

              <Button type="submit" variant="default" className="w-full mt-2">
                Send message
              </Button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-(--text-tertiary)">
            We typically respond within 24 hours.
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
