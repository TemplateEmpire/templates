/* DEMO_CONTENT */
"use client";

import { useEffect, useRef, useState } from "react";
import { Code2, Globe, Shield, CheckCircle } from "lucide-react";

const NODES = [
  {
    icon: Code2,
    label: "Your App",
    detail: "SDK request initiated",
    accent: "var(--brand-accent)",
  },
  {
    icon: Globe,
    label: "Edge Network",
    detail: "18 regions - auto-routed",
    accent: "var(--brand-accent)",
  },
  {
    icon: Shield,
    label: "API Gateway",
    detail: "Auth / rate limit / route",
    accent: "var(--accent-violet)",
  },
  {
    icon: CheckCircle,
    label: "200 OK",
    detail: "Typed response - ~23ms",
    accent: "var(--accent-green)",
  },
] as const;

export function ApiFlowSection() {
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
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className="relative px-4 sm:px-6 lg:px-8 overflow-hidden"
      style={{
        paddingTop: "var(--space-section-y)",
        paddingBottom: "var(--space-section-y)",
      }}
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center" style={{ marginBottom: "clamp(2rem, 4vh, 4rem)" }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent)]">Request lifecycle</p>
          <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">From SDK to response in milliseconds</h2>
        </div>

        {/* Horizontal flow */}
        <div ref={ref} className="relative flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-between md:gap-0">
          {NODES.map((node, i) => (
            <div key={node.label} className="flex flex-col items-center md:flex-row md:flex-1">
              {/* Node card */}
              <div
                className="relative w-full max-w-[220px] rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] px-5 py-4 transition-all duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? "scale(1)" : "scale(0.85)",
                  transitionDelay: `${i * 200}ms`,
                  boxShadow: visible
                    ? `0 0 24px color-mix(in oklch, ${node.accent}, transparent 60%), 0 0 48px color-mix(in oklch, ${node.accent}, transparent 85%)`
                    : "none",
                }}
              >
                <div className="flex flex-col items-center text-center gap-2">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `color-mix(in oklch, ${node.accent}, transparent 88%)`,
                    }}
                  >
                    <node.icon className="h-6 w-6" style={{ color: node.accent }} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{node.label}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{node.detail}</p>
                  </div>
                </div>

                {/* Response badge on last node */}
                {i === NODES.length - 1 && (
                  <div
                    className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-[var(--accent-green)]/20 bg-[var(--accent-green)]/5 px-3 py-1.5 transition-all duration-500"
                    style={{
                      opacity: visible ? 1 : 0,
                      transitionDelay: `${NODES.length * 200 + 200}ms`,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-green)]" />
                    <span className="text-xs font-medium text-[var(--accent-green)]">23ms · e2e encrypted · typed</span>
                  </div>
                )}
              </div>

              {/* Connecting arrow */}
              {i < NODES.length - 1 && (
                <div
                  className="hidden md:flex flex-1 items-center justify-center px-2 transition-all duration-500"
                  style={{
                    opacity: visible ? 0.5 : 0,
                    transitionDelay: `${i * 200 + 150}ms`,
                  }}
                >
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--brand-accent)] to-transparent" />
                  <svg width="8" height="12" viewBox="0 0 8 12" className="shrink-0 ml-1" style={{ color: "var(--brand-accent)" }}>
                    <path
                      d="M1 1l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}

              {/* Vertical connector (mobile) */}
              {i < NODES.length - 1 && (
                <div
                  className="flex md:hidden h-8 w-px items-center justify-center transition-all duration-500"
                  style={{
                    opacity: visible ? 0.4 : 0,
                    transitionDelay: `${i * 200 + 150}ms`,
                  }}
                >
                  <div className="h-full w-px bg-[var(--brand-accent)]" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
