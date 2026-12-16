'use client';

/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */

import { Quote } from 'lucide-react';
import { CardHighlighter } from '@/components/ui/card-highlighter';
import { MotionDiv } from '@/lib/motion';
import { SITE_CONFIG } from '@/config/site';

// CUSTOMISE: Replace with real customer testimonials before launch
const TESTIMONIALS = [
  {
    quote: 'The only carbon tool our CFO and Head of Sustainability both love.',
    name: 'Sarah Whitmore',
    role: 'VP Sustainability, Boreal',
    initials: 'SW',
  },
  {
    quote: 'We went from 6-week reporting cycles to 6 hours. CSRD is no longer keeping me up at night.',
    name: 'Tom Kerr',
    role: 'CFO, Anvil',
    initials: 'TK',
  },
  {
    quote: `${SITE_CONFIG.name} caught a 23% discrepancy in our Tier-2 supplier data that we would never have found manually.`,
    name: 'Amara Osei',
    role: 'ESG Director, Verdaco House',
    initials: 'AO',
  },
] as const;

function InitialsAvatar({ initials, size = 'md' }: { initials: string; size?: 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'h-12 w-12 text-sm' : 'h-9 w-9 text-xs';
  return (
    <div className={`${sizeClass} flex items-center justify-center rounded-full bg-primary/15 font-bold text-primary shrink-0`}>
      {initials}
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            What sustainability leaders say
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">Sample testimonials. These people and companies are invented.</p>
        </MotionDiv>

        <CardHighlighter className="grid gap-6 lg:grid-cols-3">
          {/* Featured testimonial — spans 2 columns */}
          <MotionDiv
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="card-highlighter-item flex flex-col rounded-2xl border border-primary/20 glass-card p-8 lg:col-span-2 hover:shadow-lg hover:border-primary/30 transition-all duration-300"
          >
            <Quote className="h-8 w-8 text-primary/40 mb-5 shrink-0" aria-hidden="true" />
            <blockquote className="flex flex-col flex-1">
              <p className="text-xl font-medium leading-relaxed text-foreground flex-1">
                &ldquo;{TESTIMONIALS[0].quote}&rdquo;
              </p>
              <footer className="mt-8 flex items-center gap-3 pt-5 border-t border-border">
                <InitialsAvatar initials={TESTIMONIALS[0].initials} size="lg" />
                <div>
                  <span className="font-semibold">{TESTIMONIALS[0].name}</span>
                  <p className="text-sm text-muted-foreground">{TESTIMONIALS[0].role}</p>
                </div>
              </footer>
            </blockquote>
          </MotionDiv>

          {/* Stacked smaller testimonials */}
          <div className="flex flex-col gap-6 lg:col-span-1">
            {TESTIMONIALS.slice(1).map(({ quote, name, role, initials }, i) => (
              <MotionDiv
                key={name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (i + 1) * 0.12 }}
                className="card-highlighter-item flex flex-col rounded-2xl border border-border bg-card p-6 flex-1 hover:shadow-md hover:border-primary/20 transition-all duration-300"
              >
                <Quote className="h-6 w-6 text-primary/40 mb-3 shrink-0" aria-hidden="true" />
                <blockquote className="flex flex-col flex-1">
                  <p className="text-foreground text-sm leading-relaxed flex-1">&ldquo;{quote}&rdquo;</p>
                  <footer className="mt-4 flex items-center gap-3 pt-3 border-t border-border">
                    <InitialsAvatar initials={initials} />
                    <div>
                      <span className="font-semibold text-sm">{name}</span>
                      <p className="text-xs text-muted-foreground">{role}</p>
                    </div>
                  </footer>
                </blockquote>
              </MotionDiv>
            ))}
          </div>
        </CardHighlighter>
      </div>
    </section>
  );
}
