"use client";

import Link from "next/link";
import { useRef, useEffect } from "react";
import gsap from "gsap";
import { TextPlugin } from "gsap/TextPlugin";
import { SITE_CONFIG } from "@/lib/site";

gsap.registerPlugin(TextPlugin);

const TERMINAL_LINES = [
  { text: "$ cortex locate --route /unknown", cls: "text-(--text-tertiary)" },
  { text: "✗ AgentNotFoundError: Route does not exist", cls: "text-(--status-error)" },
  { text: "  at cortex.router.resolve (v1.0.0)", cls: "text-(--text-tertiary)" },
  { text: "  Status: 404", cls: "text-(--text-tertiary)" },
];

export default function NotFound() {
  const linesRef = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      linesRef.current.forEach((el, i) => {
        if (!el) return;
        const original = el.dataset.text ?? "";
        el.textContent = "";
        gsap.to(el, {
          duration: original.length * 0.025,
          delay: i * 0.45,
          text: { value: original },
          ease: "none",
        });
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <main
      id="main-content"
      className="min-h-screen flex flex-col items-center justify-center grid-bg px-4"
      aria-labelledby="not-found-title"
    >
      <div className="max-w-md w-full text-center">
        <div className="panel p-8 mb-6 animate-fade-up">
          {/* Terminal header */}
          <div className="flex items-center gap-2 mb-4">
            <span
              className="w-2.5 h-2.5 rounded-full bg-(--status-error) pulse"
              aria-hidden="true"
            />
            <span className="text-xs font-mono text-(--text-tertiary)">agent.locate: error</span>
          </div>
          <div className="bg-(--bg-panel) rounded-lg p-4 text-left">
            {TERMINAL_LINES.map((line, i) => (
              <p
                key={i}
                ref={(el) => { linesRef.current[i] = el; }}
                data-text={line.text}
                className={`mono ${line.cls} ${i > 0 ? "mt-1" : "mb-1"}`}
              >
                &nbsp;
              </p>
            ))}
          </div>
        </div>

        <h1
          id="not-found-title"
          className="text-5xl font-bold text-(--text-primary) mb-2 animate-scale-in"
          style={{ animationDelay: "400ms" }}
        >
          404
        </h1>
        <p
          className="text-lg text-(--text-secondary) mb-6 animate-fade-in"
          style={{ animationDelay: "550ms" }}
        >
          This route doesn&apos;t exist in the agent registry.
        </p>

        <div
          className="flex flex-col sm:flex-row gap-3 justify-center animate-fade-up"
          style={{ animationDelay: "700ms" }}
        >
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-violet) transition-opacity"
          >
            ← Back home
          </Link>
          <Link
            href="/dashboard/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-(--border-default) text-(--text-secondary) text-sm font-semibold hover:text-(--text-primary) hover:border-(--border-hover) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) transition-colors"
          >
            Open dashboard
          </Link>
        </div>

        <p
          className="mt-6 text-xs text-(--text-tertiary) animate-fade-in"
          style={{ animationDelay: "900ms" }}
        >
          {SITE_CONFIG.name} · Command Control Center
        </p>
      </div>
    </main>
  );
}
