import { Badge } from "@/components/ui/badge";

const ENTRIES = [
  {
    version: "1.4.0",
    date: "2026-03-28",
    tag: "feature",
    title: "Multi-workspace support",
    description:
      "Create separate workspaces for staging and production environments. Each workspace has independent agent configurations, approval policies, and trace retention.",
  },
  {
    version: "1.3.2",
    date: "2026-03-15",
    tag: "improvement",
    title: "Faster trace rendering",
    description:
      "Trace timeline rendering is now 3× faster for traces with 500+ steps. We switched to virtualised rendering and lazy-loaded tool call details.",
  },
  {
    version: "1.3.1",
    date: "2026-03-08",
    tag: "fix",
    title: "Webhook retry reliability",
    description:
      "Fixed an issue where webhook deliveries could be silently dropped during network timeouts. Added exponential backoff with jitter and a dead-letter queue.",
  },
  {
    version: "1.3.0",
    date: "2026-02-24",
    tag: "feature",
    title: "DAG workflow templates",
    description:
      "Pre-built workflow templates for common multi-agent patterns: research → synthesis, code review → fix → verify, and data extraction pipelines.",
  },
  {
    version: "1.2.0",
    date: "2026-02-10",
    tag: "feature",
    title: "Cost analytics dashboard",
    description:
      "Per-agent token spend tracking, daily/weekly cost trends, and budget alerts. Set spend limits per agent or per workspace.",
  },
  {
    version: "1.1.1",
    date: "2026-01-28",
    tag: "fix",
    title: "SSO session handling",
    description:
      "Resolved edge case where SAML sessions expired silently. Sessions now refresh automatically and display a clear re-authentication prompt.",
  },
  {
    version: "1.1.0",
    date: "2026-01-15",
    tag: "feature",
    title: "Approval gate conditions",
    description:
      "Define conditional approval rules: auto-approve low-risk actions, require single approval for medium risk, and mandate dual approval for high-risk tool calls.",
  },
  {
    version: "1.0.0",
    date: "2025-12-20",
    tag: "feature",
    title: "General availability",
    description:
      "Cortex is now generally available. Includes agent orchestration, reasoning traces, human-in-the-loop gates, and fleet analytics.",
  },
] as const;

function tagVariant(tag: string) {
  switch (tag) {
    case "feature":
      return "running" as const;
    case "improvement":
      return "idle" as const;
    case "fix":
      return "default" as const;
    default:
      return "default" as const;
  }
}

export function ChangelogContent() {
  return (
    <div className="py-20 lg:py-28 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-14 animate-fade-up">
        <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
          Changelog
        </p>
        <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary)">
          What&apos;s new in Cortex
        </h1>
        <p className="mt-3 text-lg text-(--text-secondary)">
          Product updates, new features, and improvements.
        </p>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div
          className="absolute left-[7px] top-2 bottom-2 w-px bg-(--border-default)"
          aria-hidden="true"
        />

        <div className="flex flex-col gap-8">
          {ENTRIES.map(({ version, date, tag, title, description }, i) => (
            <div
              key={version}
              className="relative pl-8 animate-fade-up"
              style={{ animationDelay: `${Math.min(i * 70, 200)}ms` }}
            >
              {/* Timeline dot */}
              <span
                className="absolute left-0 top-1.5 w-[15px] h-[15px] rounded-full border-2 border-(--brand-violet) bg-(--bg-deep)"
                aria-hidden="true"
              />
              <div className="flex items-center gap-2 mb-1">
                <Badge variant={tagVariant(tag)}>{tag}</Badge>
                <span className="text-xs font-mono text-(--text-tertiary)">
                  v{version}
                </span>
                <span className="text-xs text-(--text-tertiary)">·</span>
                <time className="text-xs text-(--text-tertiary)" dateTime={date}>
                  {new Date(date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  })}
                </time>
              </div>
              <h2 className="text-base font-semibold text-(--text-primary) mb-1">
                {title}
              </h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
