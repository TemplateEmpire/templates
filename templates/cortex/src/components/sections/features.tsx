"use client";

import { useEffect, useRef } from "react";
import type React from "react";
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import {
  Eye,
  ShieldCheck,
  Share2,
  BarChart3,
  GitBranch,
  Layers,
} from "lucide-react";
import { useScrubTimeline } from "@/lib/gsap-toolkit";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const FEATURES = [
  {
    Icon: Eye,
    title: "Reasoning Trace Logs",
    description:
      "Every thought step, tool call, and intermediate output is recorded. Debug any agent's logic in seconds.",
  },
  {
    Icon: ShieldCheck,
    title: "Human-in-the-Loop Gates",
    description:
      "Risk-classified approval queues for every high-stakes agent action. Approve, reject, or modify before execution.",
  },
  {
    Icon: Share2,
    title: "Workflow DAG Visualiser",
    description:
      "Interactive directed acyclic graph showing exactly which agents call which tools and how they interconnect.",
  },
  {
    Icon: BarChart3,
    title: "Fleet Analytics",
    description:
      "Token spend, task throughput, error rates, and success metrics across your entire agent fleet in real time.",
  },
  {
    Icon: GitBranch,
    title: "Multi-Agent Orchestration",
    description:
      "Spawn sub-agents, pass context between them, and coordinate parallel workstreams from a single orchestrator.",
  },
  {
    Icon: Layers,
    title: "Multi-Modal Context",
    description:
      "Unified context viewer for text, PDFs, spreadsheets, and images. See exactly what your agents are working with.",
  },
];

export function Features() {
  const { containerRef, timelineRef } = useScrubTimeline({
    start: "top 80%",
    end: "bottom 20%",
    scrub: 0.8,
  });

  const scrubReady = useRef(false);

  useEffect(() => {
    if (scrubReady.current) return;
    scrubReady.current = true;

    const interval = setInterval(() => {
      const tl = timelineRef.current;
      if (!tl || !containerRef.current) return;
      clearInterval(interval);

      const bar = containerRef.current.querySelector("[data-progress-bar]") as HTMLElement | null;
      if (bar) {
        tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, 0);
      }

      const cards = containerRef.current.querySelectorAll("[data-feature-card]");
      cards.forEach((card, i) => {
        tl.fromTo(
          card,
          { opacity: 0.3, y: 24 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
          i * 0.12,
        );
      });
    }, 60);

    return () => clearInterval(interval);
  }, [containerRef, timelineRef]);

  return (
    <section
      ref={containerRef as React.RefObject<HTMLElement>}
      className="cv-auto py-[clamp(5rem,8vh,7rem)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center mb-14">
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
            Platform Capabilities
          </p>
          <h2 className="text-[clamp(1.8rem,3.5vw,2.8rem)] font-bold tracking-tight text-(--text-primary)">
            Everything you need to govern AI systems
          </h2>
          <p className="mt-4 text-lg text-(--text-secondary) max-w-2xl mx-auto">
            From deployment to observability, Cortex gives your team full
            control over complex multi-agent workflows.
          </p>

          {/* Scroll-scrubbed progress bar */}
          <div className="mt-6 mx-auto max-w-xs h-0.5 bg-(--border-default) rounded-full overflow-hidden">
            <div
              data-progress-bar
              className="h-full bg-(--brand-violet) origin-left"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </RevealOnScroll>

        <CardHighlighter className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-(--border-default) rounded-xl overflow-hidden border border-(--border-default)">
          {FEATURES.map(({ Icon, title, description }) => (
            <BorderGlow
              key={title}
              glowColor="var(--p-accent-600)"
              borderRadius="0"
              className="h-full"
            >
            <SpotlightCard
              spotlightColor="var(--glow-medium)"
              className="card-highlighter-item h-full bg-(--bg-deep) hover:bg-(--bg-surface) transition-colors group"
            >
              <div
                data-feature-card
                className="relative p-6"
              >
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-(--brand-violet-muted) border border-(--border-accent) mb-4 group-hover:glow-cyan transition-shadow">
                  <Icon className="w-4.5 h-4.5 text-(--brand-violet)" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-(--text-primary) mb-2">{title}</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed">{description}</p>
              </div>
            </SpotlightCard>
            </BorderGlow>
          ))}
        </CardHighlighter>
      </div>
    </section>
  );
}
