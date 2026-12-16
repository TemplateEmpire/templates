/* DEMO_CONTENT
 * Contact page renders placeholder copy, form fields, and office details.
 * Replace with real company contact channels, office address, and hook
 * the form up to your real submit endpoint before publishing.
 * See DEMO_CONTENT.md.
 */
'use client';

import { useState, type FormEvent } from 'react';
import { Mail, Clock, CheckCircle2 } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { SITE_CONFIG } from '@/config/site';

const INPUT_CLASS =
  'w-full rounded-lg border border-input bg-surface-1 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow';

const CHANNELS = [
  {
    label: 'Sales',
    email: SITE_CONFIG.email.sales,
    description: 'Talk to our team about plans, demos, and enterprise pricing.',
  },
  {
    label: 'Support',
    email: SITE_CONFIG.email.support,
    description: 'Technical issues, data questions, or account help.',
  },
  {
    label: 'Partnership enquiries',
    email: SITE_CONFIG.email.sales,
    description: 'Technology partnerships, reseller programmes, and integrations.',
  },
] as const;

export default function ContactPage() {
  // CUSTOMISE: wire `handleSubmit` to your real intake endpoint (e.g. a server
  // action or a POST to Formspree/Resend/your CRM). The demo shows a success
  // panel after submit so the form is never a silent dead-end.
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    // Replace the block below with your real submit. On failure set the
    // errorMessage state and keep `submitted` false so the form stays visible.
    setSubmitted(true);
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="max-w-2xl mx-auto mb-12 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">
            Talk to our team
          </h1>
          <p className="text-lg text-muted-foreground">
            Whether you&apos;re evaluating {SITE_CONFIG.name} or need support, we&apos;d love to hear
            from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Form — with success state so submit is never a dead-end */}
          {submitted ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-primary/30 bg-primary/5 p-8 text-center space-y-3"
            >
              <CheckCircle2 className="h-10 w-10 text-primary mx-auto" aria-hidden="true" />
              <h2 className="text-xl font-semibold text-foreground">Message received</h2>
              <p className="text-sm text-muted-foreground">
                Thanks. We&apos;ll reply within 1 business day to the email you provided. For
                urgent queries, email <a href={`mailto:${SITE_CONFIG.email.sales}`} className="text-primary underline">{SITE_CONFIG.email.sales}</a> directly.
              </p>
              <Button type="button" variant="outline" onClick={() => setSubmitted(false)}>
                Send another message
              </Button>
            </div>
          ) : (
          <form
            className="space-y-5"
            onSubmit={handleSubmit}
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="first-name" className="block text-sm font-medium text-foreground mb-1.5">
                  First name
                </label>
                <input id="first-name" type="text" placeholder="Elena" required className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="last-name" className="block text-sm font-medium text-foreground mb-1.5">
                  Last name
                </label>
                <input id="last-name" type="text" placeholder="Smith" className={INPUT_CLASS} />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                Work email
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                required
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="company" className="block text-sm font-medium text-foreground mb-1.5">
                Company
              </label>
              <input id="company" type="text" placeholder="Boreal" className={INPUT_CLASS} />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-foreground mb-1.5">
                Message
              </label>
              <textarea
                id="message"
                rows={5}
                placeholder="Tell us about your sustainability reporting needs..."
                required
                className={`${INPUT_CLASS} resize-none`}
              />
            </div>

            <div className="flex items-center gap-3">
              {/* WCAG 2.2 SC 2.5.8: minimum 24×24 interactive target */}
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center">
                <input
                  id="privacy"
                  type="checkbox"
                  required
                  className="h-6 w-6 rounded border-border accent-primary cursor-pointer"
                />
              </span>
              <label htmlFor="privacy" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
                I agree to {SITE_CONFIG.name}&apos;s{' '}
                <a href="/privacy/" className="text-primary hover:underline">
                  privacy policy
                </a>
                .{' '}
                <span className="text-destructive" aria-hidden="true">*</span>
              </label>
            </div>

            <Button type="submit" className="w-full" size="lg">
              Send message
            </Button>
            {errorMessage && (
              <p role="alert" className="text-sm text-destructive">
                {errorMessage}
              </p>
            )}
          </form>
          )}

          {/* Contact info */}
          <div className="space-y-8 lg:pt-4">
            {CHANNELS.map((channel) => (
              <div key={channel.label} className="flex items-start gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{channel.label}</p>
                  <a
                    href={`mailto:${channel.email}`}
                    className="text-sm text-primary hover:underline"
                  >
                    {channel.email}
                  </a>
                  <p className="text-sm text-muted-foreground mt-0.5">{channel.description}</p>
                </div>
              </div>
            ))}

            <div className="flex items-start gap-4 pt-6 border-t border-border">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Response time</p>
                <p className="text-sm text-muted-foreground">Within 1 business day</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
