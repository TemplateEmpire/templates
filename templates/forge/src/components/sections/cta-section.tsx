/* DEMO_CONTENT */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { RadarSweep } from "@/components/ui/radar-sweep";
import { TextSheen } from "@/components/ui/text-sheen";
import { BorderGlow } from "@/components/ui/border-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/lib/site-config";
import { IS_DEMO } from "@/lib/demo";

const QUICKSTART_COMMAND = `npx ${SITE_CONFIG.api.cliCommand} init my-project`;

export function CTASection() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  useGSAP(
    () => {
      const el = terminalRef.current;
      if (!el) return;

      const prefersReduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced) return;

      /* Terminal typing effect */
      const terminalText = el.querySelector<HTMLElement>(".cta-terminal-text");
      if (terminalText) {
        const fullText = QUICKSTART_COMMAND;
        terminalText.textContent = "";
        gsap.to(terminalText, {
          text: { value: fullText, delimiter: "" },
          duration: 1.2,
          ease: "none",
          scrollTrigger: {
            trigger: terminalText,
            start: "top 90%",
            once: true,
          },
        });
      }
    },
    { scope: terminalRef },
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function copyQuickstart() {
    try {
      await navigator.clipboard.writeText(QUICKSTART_COMMAND);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState("idle"), 1800);
  }

  return (
    <section
      className="section-offscreen relative overflow-hidden border-t border-[var(--border-primary)]"
    >
      <div className="absolute inset-0 z-0 flex items-center justify-center" aria-hidden="true">
        <RadarSweep className="w-[44rem] shrink-0 opacity-20" />
      </div>

      <div
        className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,480px)] lg:px-8 lg:text-left"
        style={{
          paddingTop: "var(--space-section-y)",
          paddingBottom: "var(--space-section-y)",
        }}
      >
        <div className="text-center lg:text-left">
          <RevealOnScroll variant="fade-up" delayMs={100}>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              <TextSheen text="Ready to" /> <span className="text-[var(--brand-accent)]">build?</span>
            </h2>
          </RevealOnScroll>

          <RevealOnScroll variant="fade-up" delayMs={170}>
            <p className="mx-auto mt-4 max-w-lg text-base text-[var(--text-secondary)] lg:mx-0">
              Get your API keys in under 60 seconds. No credit card required.
            </p>
          </RevealOnScroll>

          <RevealOnScroll
            variant="fade-up"
            delayMs={240}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
          >
            <Link
              href={IS_DEMO ? "/dashboard/" : "/register/"}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md bg-[var(--brand-accent)] px-5 py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              {/* Hover glow sweep */}
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[var(--highlight-edge)] to-transparent transition-transform duration-500 group-hover:translate-x-full" />
              {IS_DEMO ? "Try the live demo" : "Start building"}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/docs/"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border-primary)] bg-transparent px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--hover-bg)]"
            >
              Read the docs
            </Link>
          </RevealOnScroll>
        </div>

        {/* Terminal quickstart — full window chrome with typing effect */}
        <RevealOnScroll variant="fade-up" delayMs={310}>
          <BorderGlow className="mx-auto max-w-full" borderRadius="0.75rem" glowWidth={1.5}>
            <div
              ref={terminalRef}
              className="overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)] text-left shadow-[0_0_40px_var(--brand-glow)]"
            >
              {/* Window chrome */}
              <div className="flex items-center gap-2 border-b border-[var(--border-primary)] bg-[var(--bg-elevated)] px-4 py-2.5">
                <span className="h-3 w-3 rounded-full bg-[var(--status-error)]/60" />
                <span className="h-3 w-3 rounded-full bg-[var(--status-warning)]/60" />
                <span className="h-3 w-3 rounded-full bg-[var(--status-success)]/60" />
                <span className="ml-2 font-mono text-xs text-[var(--text-tertiary)]">terminal</span>
                <button
                  type="button"
                  onClick={copyQuickstart}
                  aria-label={copyState === "copied" ? "Quickstart command copied" : "Copy quickstart command"}
                  className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                >
                  {copyState === "copied" ? (
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-[var(--status-success)]" />
                  ) : (
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              {/* Terminal body */}
              <div className="flex min-h-16 items-center gap-2 overflow-x-auto px-5 py-4">
                <span className="font-mono text-sm text-[var(--brand-accent)]">$</span>
                <code className="cta-terminal-text whitespace-nowrap font-mono text-sm text-[var(--text-secondary)]">
                  {QUICKSTART_COMMAND}
                </code>
                <span className="terminal-cursor font-mono text-[var(--brand-accent)]">▊</span>
              </div>
              <div aria-live="polite" className="sr-only">
                {copyState === "copied" ? "Quickstart command copied." : copyState === "error" ? "Copy failed." : ""}
              </div>
            </div>
          </BorderGlow>
        </RevealOnScroll>
      </div>
    </section>
  );
}
