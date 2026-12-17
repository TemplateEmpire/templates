"use client";

import { useRef } from "react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { OrchestratorCanvas } from "@/components/dashboard/orchestrator-canvas";

/*
 * Agent Orchestrator (Live) — Marketing showcase §03.5.
 *
 * Thin marketing wrapper around <OrchestratorCanvas>: adds the section
 * header copy, ambient framing and aria-labelledby anchor. The DAG +
 * trace + stat tiles + approval gate + token meter composition lives
 * in components/dashboard/orchestrator-canvas.tsx and is shared with
 * the /dashboard/workflow/ page so developers who follow "View live
 * dashboard" arrive at the same depth of experience that sold them.
 */

export function AgentOrchestratorLive() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="agent-orchestrator-live"
      aria-labelledby="aol-heading"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-(--accent)/25 bg-(--accent)/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.08em] text-(--accent)">
            <span className="size-1.5 animate-pulse motion-reduce:animate-none rounded-full bg-(--accent)" />
            Live · orchestrator
          </p>
          <h2
            id="aol-heading"
            className="mb-4 font-bold leading-[1.05] tracking-[-0.025em] text-(--text-primary)"
            style={{ fontSize: "var(--fs-4xl)" }}
          >
            Watch the agents{" "}
            <em className="not-italic text-(--accent)">work it out</em>.
          </h2>
          <p
            className="text-(--text-secondary) text-pretty"
            style={{ fontSize: "var(--fs-lg)" }}
          >
            Real DAG. Real trace. Approval gate built in. Every run is an
            inspectable graph, not a black-box prompt.
          </p>
        </RevealOnScroll>

        <OrchestratorCanvas />
      </div>
    </section>
  );
}
