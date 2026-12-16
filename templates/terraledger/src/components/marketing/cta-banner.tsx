'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RidgeLines } from "@/components/ui/ridge-lines";
import { TextSheen } from "@/components/ui/text-sheen";
import { SITE_CONFIG } from '@/config/site';
import { RevealOnScroll } from '@/components/ui/reveal-on-scroll';

export function CtaBanner() {
  return (
    <section style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll
          variant="fade-up"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 px-8 text-center sm:px-16"
          style={{ paddingTop: 'clamp(3rem, 6vh, 4rem)', paddingBottom: 'clamp(3rem, 6vh, 4rem)' }}
        >
          <RidgeLines className="absolute inset-0 text-primary-foreground opacity-60" />

          {/* Background pattern — primary-foreground is the contrasting token
              against the primary gradient surface, so the glows adapt if the
              theme tokens change. */}
          <div className="absolute inset-0 opacity-10" aria-hidden="true">
            <div className="absolute -left-10 -top-10 h-72 w-72 rounded-full bg-primary-foreground blur-3xl" />
            <div className="absolute -right-10 -bottom-10 h-72 w-72 rounded-full bg-primary-foreground blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-primary-foreground/50 blur-3xl" />
          </div>

          <div className="relative z-10">
            {/* Drop /70 opacity — white-at-70% on teal-600 ≈3.2:1, fails WCAG 1.4.3 for 14px mono uppercase */}
            <p className="font-mono text-sm font-semibold uppercase tracking-widest text-primary-foreground mb-4">
              CSRD deadline is approaching
            </p>
            <h2 className="font-display text-3xl font-extrabold text-primary-foreground sm:text-4xl lg:text-5xl leading-[1.2]">
              <TextSheen text="Start your carbon audit today." className="inline" />
            </h2>
            <p className="mt-6 text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              Use {SITE_CONFIG.name} to turn compliance pressure into competitive
              advantage.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 font-bold"
                asChild
              >
                <Link href="/register/">Get started free</Link>
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="text-primary-foreground hover:bg-primary-foreground/10 border border-primary-foreground/30"
                asChild
              >
                <Link href="/contact/" className="group inline-flex items-center gap-1.5">
                  Talk to an expert
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
