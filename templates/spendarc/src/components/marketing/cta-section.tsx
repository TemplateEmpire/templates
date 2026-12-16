"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TextSheen } from "@/components/ui/text-sheen";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/config/site";

export function CtaSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="cv-auto relative overflow-hidden border-t border-border" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      {/* WebGL ambient glow (dark) / CSS fallback (light) */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="hidden dark:block h-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={0.55} intensity={0.14} />
        </div>
        <div className="dark:hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-primary/[0.06] blur-[120px]" />
        </div>
      </div>
      <div className="relative z-10 mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up">
          <h2 className="font-sans text-3xl font-bold tracking-tight lg:text-4xl">
            <TextSheen text={`Join finance teams using ${SITE_CONFIG.name}`} />
          </h2>
          <p className="mt-4 text-muted-foreground">
            Get started in minutes. No credit card required. Cancel any time.
          </p>
        </RevealOnScroll>
        <RevealOnScroll variant="fade-up" delayMs={200} className="mt-8">
          {submitted ? (
            <p className="animate-scale-in font-medium text-[var(--credit)]">
              Thanks! We&apos;ll be in touch shortly.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-3 sm:flex-row sm:justify-center"
            >
              <label htmlFor="cta-email" className="sr-only">
                Work email address
              </label>
              <Input
                id="cta-email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="sm:w-72"
              />
              <Button type="submit">Get started free</Button>
            </form>
          )}
        </RevealOnScroll>
      </div>
    </section>
  );
}
