import Link from "next/link";
import {
  Eye, ShieldCheck, Share2, BarChart3, GitBranch, Layers,
  Brain, Terminal, Key, Database, Workflow, Gauge,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const FEATURE_GROUPS = [
  {
    label: "Orchestration",
    features: [
      { Icon: Share2, title: "Workflow DAG Visualiser", description: "Interactive directed acyclic graph showing agent orchestration, tool calls, and data flow in real time." },
      { Icon: GitBranch, title: "Multi-Agent Coordination", description: "Spawn sub-agents, pass context between them, and coordinate parallel workstreams from a single orchestrator." },
      { Icon: Workflow, title: "Agent Builder", description: "Visual drag-and-drop workflow designer. Connect models, tools, conditions, and outputs without writing code." },
    ],
  },
  {
    label: "Observability",
    features: [
      { Icon: Eye, title: "Reasoning Trace Logs", description: "Every thought step, tool call, and intermediate output is recorded. Debug any agent's logic in seconds." },
      { Icon: BarChart3, title: "Fleet Analytics", description: "Token spend, task throughput, error rates, and success metrics across your entire agent fleet." },
      { Icon: Terminal, title: "Run Logs & Streaming", description: "Real-time log streaming with severity filtering, agent filtering, regex search, and auto-scroll." },
    ],
  },
  {
    label: "Governance",
    features: [
      { Icon: ShieldCheck, title: "Human-in-the-Loop Gates", description: "Risk-classified approval queues for every high-stakes agent action. Approve, reject, or modify before execution." },
      { Icon: Gauge, title: "Rate Limits & Budgets", description: "Per-agent token budgets, per-team API rate limits, and automatic cost alerting when thresholds are reached." },
      { Icon: Key, title: "API Key Management", description: "Granular permissions per key, usage tracking, rate limits, and one-click revocation." },
    ],
  },
  {
    label: "Knowledge & Models",
    features: [
      { Icon: Database, title: "Knowledge Base / RAG", description: "Upload documents, auto-chunk, embed, and make them available to agents via vector search." },
      { Icon: Brain, title: "Model Configuration", description: "Multi-provider model routing with cost comparison, latency benchmarks, and fallback chains." },
      { Icon: Layers, title: "Multi-Modal Context", description: "Unified context viewer for text, PDFs, spreadsheets, and images. See exactly what your agents work with." },
    ],
  },
];

export function FeaturesContent() {
  return (
    <div className="py-[clamp(5rem,8vh,7rem)]">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vh,5rem)]">
          <div className="text-center mb-16 animate-fade-up">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
              Platform Capabilities
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold tracking-tight text-(--text-primary)">
              Everything you need to govern AI agents
            </h1>
            <p className="mt-4 text-lg text-(--text-secondary) max-w-2xl mx-auto">
              From deployment to observability, Cortex gives your team full control
              over complex multi-agent workflows at production scale.
            </p>
          </div>
        </div>
      </div>

      {/* Feature Groups */}
      {FEATURE_GROUPS.map(({ label, features }, gi) => (
        <section
          key={label}
          className={`cv-auto py-[clamp(3rem,5vh,4.5rem)] ${gi % 2 === 1 ? "bg-(--bg-panel)" : ""}`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-8 animate-fade-up">
              {label}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {features.map(({ Icon, title, description }, fi) => (
                <div
                  key={title}
                  className="animate-fade-up"
                  style={{ animationDelay: `${fi * 100}ms` }}
                >
                  <SpotlightCard
                    spotlightColor="var(--glow-faint)"
                    className="panel p-6 h-full"
                  >
                    <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-(--brand-violet-muted) border border-(--border-accent) mb-4">
                      <Icon className="w-4.5 h-4.5 text-(--brand-violet)" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-semibold text-(--text-primary) mb-2">{title}</h3>
                    <p className="text-sm text-(--text-secondary) leading-relaxed">{description}</p>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <div className="cv-auto py-[clamp(3rem,5vh,4.5rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-up">
            <p className="text-lg text-(--text-secondary) mb-6">
              Ready to orchestrate your AI agents?
            </p>
            <Link
              href="/register/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Start free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
