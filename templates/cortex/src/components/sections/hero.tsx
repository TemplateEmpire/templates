"use client";

import type React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Shield, Activity, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/ui/status-dot";

import { TextScramble } from "@/components/ui/text-scramble";
import { HeroTerminal } from "./hero-terminal";
import { StarBorder } from "@/components/ui/star-border";
import { useSplitReveal, useParallaxLayers } from "@/lib/gsap-toolkit";

const CoreOrb = dynamic(() => import("@/components/ui/core-orb").then((m) => m.CoreOrb), {
  ssr: false,
  loading: () => <div className="size-[300px]" aria-hidden="true" />,
});

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const LIVE_AGENTS = [
  { name: "Research Coordinator", status: "running" as const, model: "Cortex Reason", tasks: 3 },
  { name: "Security Auditor", status: "running" as const, model: "Cortex Fast", tasks: 2 },
  { name: "Code Review Agent", status: "idle" as const, model: "Cortex Pro", tasks: 0 },
];

export function Hero() {
  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.02,
    duration: 0.5,
    fromY: 30,
    rotateX: 15,
    scrollTrigger: false,
  });

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: "[data-parallax='glow']", speed: -0.3 },
      { selector: "[data-parallax='copy']", speed: -0.15 },
      { selector: "[data-parallax='panel']", speed: -0.05 },
    ],
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="relative overflow-hidden min-h-[100dvh] flex items-center py-20 lg:py-28 grid-bg"
    >
      {/* Ambient glow — parallax layer */}
      <div
        data-parallax="glow"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="w-[600px] h-[400px] rounded-full blur-[120px] opacity-20 bg-(--brand-violet)" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center gap-12 lg:gap-16">

          {/* Left: copy */}
          <div data-parallax="copy" className="flex-1 max-w-2xl">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-(--border-accent) bg-(--brand-violet-muted) mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-(--brand-violet) pulse" />
                <TextScramble charset="katakana" speed={30} className="text-xs text-(--brand-violet)">
                  6 agents active · 18 tasks queued
                </TextScramble>
              </div>
            </div>

            <h1
              ref={headlineRef as React.RefObject<HTMLHeadingElement>}
              className="text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.08] tracking-tight text-(--text-primary)"
            >
              Trace, gate, and govern your agent fleet.
            </h1>

            <p
              className="mt-5 text-lg text-(--text-secondary) leading-relaxed max-w-xl animate-fade-up"
              style={{ animationDelay: "180ms" }}
            >
              Cortex records every step your agents take, asks a person before risky actions, and draws the graph behind each run.
            </p>

            <div
              className="mt-8 flex flex-wrap gap-3 animate-fade-up"
              style={{ animationDelay: "280ms" }}
            >
              <Button asChild size="lg">
<Link href="/register/">Start free <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
</Button>
              {IS_DEMO ? (
                <Button asChild variant="secondary" size="lg">
<Link href="/dashboard/">View live dashboard</Link>
</Button>
              ) : (
                <Button asChild variant="secondary" size="lg">
<Link href="/contact/">Book a demo</Link>
</Button>
              )}
            </div>

            
            <div
              className="mt-8 flex flex-wrap items-center gap-4 text-sm text-(--text-tertiary) animate-fade-in"
              style={{ animationDelay: "450ms" }}
            >
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-(--brand-violet)" aria-hidden="true" /> Every step logged
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-(--brand-violet)" aria-hidden="true" /> Approval before risky actions
              </span>
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-(--brand-violet)" aria-hidden="true" /> Live status for each run
              </span>
            </div>
          </div>

          {/* Right: live agent panel — parallax layer */}
          <div
            data-parallax="panel"
            className="relative flex-1 max-w-sm lg:max-w-md w-full animate-fade-up"
            style={{ animationDelay: "200ms", animationDuration: "700ms" }}
            aria-label="Live agent preview"
          >
            {/* Orb, showing above and beside the panel */}
            <div
              className="absolute -top-32 -right-28 z-0 opacity-90 pointer-events-none"
              aria-hidden="true"
            >
              <CoreOrb size={420} />
            </div>

            <StarBorder color="var(--p-accent-600)" borderRadius="0.75rem">
            <div className="relative z-10 glow-cyan rounded-xl overflow-hidden">
            {/* Panel header */}
            <div className="bg-(--bg-surface) border-b border-(--border-default) px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-(--status-running) pulse" />
                <span className="text-xs font-mono text-(--text-secondary)">cortex.agents.live</span>
              </div>
              <span className="text-xs font-mono text-(--brand-violet)">↑ live</span>
            </div>

            {/* Agent list */}
            <div className="bg-(--bg-surface) divide-y divide-(--border-default)">
              {LIVE_AGENTS.map((agent) => (
                <div key={agent.name} className="px-4 py-3 flex items-center gap-3">
                  <StatusDot status={agent.status} pulse={agent.status === "running"} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-(--text-primary) truncate">{agent.name}</p>
                    <p className="text-xs font-mono text-(--text-tertiary) mt-0.5">{agent.model}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={agent.status === "running" ? "running" : "idle"}>
                      {agent.status}
                    </Badge>
                    {agent.tasks > 0 && (
                      <TextScramble charset="katakana" speed={30} className="text-[10px] text-(--text-tertiary)">
                        {`${agent.tasks} task${agent.tasks !== 1 ? "s" : ""}`}
                      </TextScramble>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Terminal footer */}
            <HeroTerminal />
            </div>
            </StarBorder>
          </div>
        </div>
      </div>
    </section>
  );
}
