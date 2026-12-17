"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { TextPlugin } from "gsap/TextPlugin";

gsap.registerPlugin(TextPlugin);

const TERMINAL_LINES = [
  { text: "$ cortex list agents", cls: "text-(--text-tertiary)" },
  { text: "✗ No agents found in workspace", cls: "text-(--status-error)" },
  { text: "$ cortex deploy --help", cls: "text-(--text-tertiary)" },
  { text: "Deploy an agent:", cls: "text-(--text-secondary)" },
  { text: "cortex deploy --name my-agent --model cortex-pro --tools web_search", cls: "text-(--brand-violet)" },
  { text: "↑ Try it in the dashboard", cls: "text-(--status-running)" },
];

export function EmptyContent() {
  const linesRef = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      linesRef.current.forEach((el, i) => {
        if (!el) return;
        const original = el.dataset.text ?? "";
        el.textContent = "";
        gsap.to(el, {
          duration: original.length * 0.02,
          delay: i * 0.4,
          text: { value: original },
          ease: "none",
        });
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="panel p-8 max-w-md w-full mb-6 animate-fade-up">
        {/* Terminal mock */}
        <div className="flex items-center gap-2 mb-4">
          {["bg-(--status-error)", "bg-(--brand-amber)", "bg-(--status-running)"].map((c, i) => (
            <span key={i} className={`w-2.5 h-2.5 rounded-full ${c}`} aria-hidden="true" />
          ))}
          <span className="text-xs font-mono text-(--text-tertiary) ml-1">terminal</span>
        </div>
        <div className="text-left">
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
        className="text-2xl font-bold tracking-tight text-(--text-primary) mb-2 animate-fade-in"
        style={{ animationDelay: "400ms" }}
      >
        Your fleet is empty
      </h1>
      <p
        className="text-sm text-(--text-secondary) mb-6 max-w-sm animate-fade-in"
        style={{ animationDelay: "550ms" }}
      >
        Deploy your first agent to start monitoring, tracing, and governing AI workflows in real time.
      </p>

      <div
        className="flex flex-wrap gap-3 justify-center animate-fade-up"
        style={{ animationDelay: "700ms" }}
      >
        <Link
          href="/dashboard/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-violet) transition-opacity"
        >
          View demo fleet
        </Link>
        <a
          href="https://docs.example.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-(--border-default) text-(--text-secondary) text-sm font-semibold hover:text-(--text-primary) hover:border-(--border-hover) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) transition-colors"
        >
          Read the docs ↗
        </a>
      </div>
    </div>
  );
}
