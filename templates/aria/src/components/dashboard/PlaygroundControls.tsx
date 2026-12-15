/* DEMO_CONTENT */
/*
 * Dashboard playground controls render demo endpoint and response metadata.
 * Replace endpoint labels, sample status values, latency, token counts, and
 * cost examples with your live API contract before publishing.
 */

import type { KeyboardEvent } from "react";
import { ArrowRight, Clock, Code, Globe, Terminal, Zap } from "lucide-react";
import { ENDPOINTS, METHODS_COLOR } from "@/components/dashboard/playground-data";

export type PlaygroundTab = "request" | "response" | "code";

const PLAYGROUND_TABS: ReadonlyArray<{
  id: PlaygroundTab;
  icon: typeof Terminal;
}> = [
  { id: "request", icon: Terminal },
  { id: "response", icon: ArrowRight },
  { id: "code", icon: Code },
];

export function EndpointSelect({
  activeEndpoint,
  onSelectEndpoint,
}: {
  activeEndpoint: number;
  onSelectEndpoint: (index: number) => void;
}) {
  const endpoint = ENDPOINTS[activeEndpoint] ?? ENDPOINTS[0];

  return (
    <div className="relative flex-1">
      <label htmlFor="playground-endpoint-select" className="sr-only">
        Select API endpoint
      </label>
      <select
        id="playground-endpoint-select"
        value={activeEndpoint}
        onChange={(event) => onSelectEndpoint(Number(event.target.value))}
        className="min-h-11 w-full appearance-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) py-2.5 pl-4 pr-24 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none"
      >
        {ENDPOINTS.map((ep, index) => (
          <option key={ep.path} value={index}>
            {ep.method} {ep.path}
          </option>
        ))}
      </select>
      <span
        className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-xs font-bold ${METHODS_COLOR[endpoint.method] ?? ""}`}
        aria-hidden="true"
      >
        {endpoint.method}
      </span>
    </div>
  );
}

export function PlaygroundTabs({
  tab,
  response,
  onChange,
}: {
  tab: PlaygroundTab;
  response: string | null;
  onChange: (tab: PlaygroundTab) => void;
}) {
  const focusTab = (nextTab: PlaygroundTab) => {
    onChange(nextTab);
    window.requestAnimationFrame(() => {
      document.getElementById(`playground-tab-${nextTab}`)?.focus();
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const lastIndex = PLAYGROUND_TABS.length - 1;
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? lastIndex
        : event.key === "ArrowRight"
          ? (index + 1) % PLAYGROUND_TABS.length
          : (index - 1 + PLAYGROUND_TABS.length) % PLAYGROUND_TABS.length;
    const nextTab = PLAYGROUND_TABS[nextIndex]?.id;
    if (nextTab) focusTab(nextTab);
  };

  return (
    <div className="flex gap-1 rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-1" role="tablist" aria-label="Playground panels">
      {PLAYGROUND_TABS.map(({ id, icon: Icon }, index) => (
        <button
          key={id}
          id={`playground-tab-${id}`}
          type="button"
          role="tab"
          tabIndex={tab === id ? 0 : -1}
          aria-selected={tab === id}
          aria-controls={`playground-panel-${id}`}
          onClick={() => onChange(id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
          className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${tab === id ? "bg-(--brand-accent)/10 text-(--brand-accent-text)" : "text-(--text-tertiary) hover:text-(--text-secondary)"}`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {id === "response" && response ? (
            <span className="flex items-center gap-1.5">Response<span className="rounded-md bg-severity-success/10 px-1.5 py-0.5 text-xs font-bold text-severity-success">200</span></span>
          ) : id}
        </button>
      ))}
    </div>
  );
}

export function ResponseStats() {
  return (
    <div className="grid gap-3 sm:grid-cols-4">
      {[
        { label: "Status", value: "200 OK", color: "text-severity-success bg-severity-success/10", icon: Globe },
        { label: "Latency", value: "847ms", color: "text-severity-info bg-severity-info/10", icon: Clock },
        { label: "Tokens", value: "175", color: "text-[var(--model-violet)] bg-[var(--model-violet)]/10", icon: Zap },
        { label: "Est. Cost", value: "$0.0026", color: "text-severity-warning bg-severity-warning/10", icon: Code },
      ].map((stat) => (
        <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.color}`}><stat.icon className="h-4 w-4" aria-hidden="true" /></div>
          <div>
            <p className="text-sm font-semibold text-(--text-primary)">{stat.value}</p>
            <p className="text-xs text-(--text-tertiary)">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
