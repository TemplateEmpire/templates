import Link from "next/link";
import {
  BookOpen,
  Rocket,
  Shield,
  Code2,
  BarChart3,
  Settings,
  Plug,
  HelpCircle,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const DOC_CATEGORIES = [
  {
    Icon: Rocket,
    title: "Getting Started",
    description: "Quick-start guide, SDK installation, and your first agent connection in under 5 minutes.",
    articles: ["Installation", "Quick Start", "Project Structure", "Environment Setup"],
  },
  {
    Icon: Code2,
    title: "Agent SDK",
    description: "Instrument your agents with the Cortex SDK. TypeScript and Python clients with a generic callback bridge for any runtime.",
    articles: ["Agent SDK · TypeScript", "Agent SDK · Python", "Callback Bridge", "Custom Agents"],
  },
  {
    Icon: Shield,
    title: "Governance",
    description: "Configure approval gates, risk classification, escalation policies, and compliance rules.",
    articles: ["Approval Gates", "Risk Classification", "Escalation Policies", "Audit Logs"],
  },
  {
    Icon: BarChart3,
    title: "Observability",
    description: "Reasoning traces, token analytics, error tracking, and real-time fleet monitoring.",
    articles: ["Trace Logs", "Fleet Analytics", "Error Tracking", "Alerting"],
  },
  {
    Icon: Plug,
    title: "Integrations",
    description: "Wire Cortex into your existing toolchain: team chat, on-call paging, version control, and webhooks.",
    articles: ["Webhooks", "Team Chat Bridge", "Version Control Bridge", "On-call Alerting"],
  },
  {
    Icon: Settings,
    title: "Configuration",
    description: "Team management, workspace settings, API keys, and SSO/SAML setup.",
    articles: ["Team Management", "API Keys", "SSO / SAML", "Workspace Settings"],
  },
  {
    Icon: BookOpen,
    title: "Guides",
    description: "In-depth tutorials on multi-agent patterns, cost optimisation, and production best practices.",
    articles: ["Multi-Agent Patterns", "Cost Optimisation", "Production Checklist", "Scaling Agents"],
  },
  {
    Icon: HelpCircle,
    title: "API Reference",
    description: "Complete REST and WebSocket API documentation with request/response examples.",
    articles: ["Authentication", "Agents API", "Traces API", "Webhooks API"],
  },
] as const;

export function DocsContent() {
  return (
    <div className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-14 animate-fade-up">
        <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
          Documentation
        </p>
        <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary)">
          Learn Cortex
        </h1>
        <p className="mt-3 text-lg text-(--text-secondary) max-w-2xl">
          Everything you need to orchestrate, monitor, and govern multi-agent AI
          systems in production.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {DOC_CATEGORIES.map(({ Icon, title, description, articles }, i) => (
          <div
            key={title}
            className="animate-fade-up transition-transform duration-200 hover:-translate-y-[3px]"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <SpotlightCard
              spotlightColor="var(--glow-faint)"
              className="panel p-5 h-full flex flex-col"
            >
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-8 h-8 rounded-lg bg-(--brand-violet-muted) border border-(--border-accent) flex items-center justify-center">
                  <Icon className="w-4 h-4 text-(--brand-violet)" aria-hidden="true" />
                </span>
                <h2 className="text-sm font-semibold text-(--text-primary)">{title}</h2>
              </div>
              <p className="text-xs text-(--text-secondary) leading-relaxed mb-4 flex-1">
                {description}
              </p>
              <ul className="flex flex-col gap-1.5">
                {articles.map((article) => (
                  <li key={article}>
                    <Link
                      href="/docs/"
                      className="text-xs text-(--text-tertiary) hover:text-(--brand-violet) transition-colors"
                    >
                      {article}
                    </Link>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </div>
        ))}
      </div>
    </div>
  );
}
