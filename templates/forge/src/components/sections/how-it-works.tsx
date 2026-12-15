/* DEMO_CONTENT */
"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/site-config";

const SDK_PACKAGE = SITE_CONFIG.api.sdkPackage;
const CLI_COMMAND = SITE_CONFIG.api.cliCommand;
const CLIENT_NAME = SITE_CONFIG.api.cliCommand;

const STEPS = [
  {
    num: "01",
    title: "Install the SDK",
    description: "One command. Type-safe clients for TypeScript, Python, Go, and Rust, with full autocomplete from day one.",
    code: `npm install ${SDK_PACKAGE}`,
  },
  {
    num: "02",
    title: "Configure your keys",
    description: "Generate API keys with granular scopes and expiration controls. Rotate or revoke instantly from the dashboard.",
    code: `const ${CLIENT_NAME} = new ${SITE_CONFIG.name}({ apiKey: "fk_live_a3f8b2c1" });`,
  },
  {
    num: "03",
    title: "Ship to production",
    description:
      "Deploy to 18 edge regions in one command. Automatic failover, regional pinning, and a 99.97% uptime SLA on Pro and Enterprise.",
    code: `${CLI_COMMAND} deploy --region=auto`,
  },
] as const;

function StepCard({ step, index }: { step: (typeof STEPS)[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      queueMicrotask(() => setVisible(true));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="group relative transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transitionDelay: `${index * 120}ms`,
      }}
    >
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6 transition-shadow duration-300 hover:shadow-[0_0_30px_var(--brand-glow)]">
        <div className="flex items-start gap-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono text-sm font-bold text-[var(--brand-accent)]">
            {step.num}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{step.description}</p>
            <div className="mt-4 overflow-x-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-deep)] px-4 py-2.5 font-mono text-sm text-[var(--brand-accent)]">
              <span className="mr-2 text-[var(--text-tertiary)]">$</span>
              <code>{step.code}</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section
      className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8"
      style={{
        paddingTop: "var(--space-section-y)",
        paddingBottom: "var(--space-section-y)",
      }}
    >
      <div className="text-center">
        <p className="text-sm font-medium text-[var(--brand-accent)]">How It Works</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Three steps to <span className="text-[var(--brand-accent)]">production</span>
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base text-[var(--text-secondary)]">From install to deploy in under five minutes.</p>
      </div>

      <div className="mt-16 flex flex-col gap-6">
        {STEPS.map((step, i) => (
          <StepCard key={step.num} step={step} index={i} />
        ))}
      </div>
    </section>
  );
}
