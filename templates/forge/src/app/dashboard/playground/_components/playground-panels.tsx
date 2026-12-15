"use client";

import { useId, type Dispatch, type SetStateAction } from "react";
import { ArrowRight, Check, ChevronDown, ChevronRight, Clock, Copy, Loader2, Play, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";
import { ENDPOINTS, METHOD_COLORS, getEndpointData, type EndpointData } from "./playground-data";

export interface SelectedEndpoint {
  method: string;
  path: string;
}

export type RequestTab = "headers" | "body";
export type ResponseTab = "body" | "headers";

interface EndpointBrowserProps {
  selectedEndpoint: SelectedEndpoint;
  expandedGroups: Set<string>;
  activeTab: RequestTab;
  onToggleGroup: (group: string) => void;
  onSelectEndpoint: (endpoint: SelectedEndpoint, nextTab?: RequestTab) => void;
}

export function EndpointBrowser({
  selectedEndpoint,
  expandedGroups,
  activeTab,
  onToggleGroup,
  onSelectEndpoint,
}: Readonly<EndpointBrowserProps>) {
  const groupListId = useId();

  return (
    <div className="border-b border-[var(--border-primary)] bg-[var(--bg-surface)] lg:border-b-0 lg:border-r">
      <div className="border-b border-[var(--border-primary)] px-3 py-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Endpoints</p>
      </div>
      <div className="max-h-[500px] overflow-y-auto p-1.5">
        {ENDPOINTS.map((group) => (
          <div key={group.group} className="mb-1">
            <button
              type="button"
              onClick={() => onToggleGroup(group.group)}
              aria-expanded={expandedGroups.has(group.group)}
              aria-controls={`${groupListId}-${group.group.replace(/\s+/g, "-").toLowerCase()}`}
              className="flex min-h-11 w-full items-center gap-1.5 rounded px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
            >
              {expandedGroups.has(group.group) ? (
                <ChevronDown aria-hidden="true" className="h-3 w-3 shrink-0" />
              ) : (
                <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              )}
              {group.group}
            </button>
            {expandedGroups.has(group.group) && (
              <div id={`${groupListId}-${group.group.replace(/\s+/g, "-").toLowerCase()}`} className="ml-2 space-y-0.5">
                {group.items.map((ep) => {
                  const active = selectedEndpoint.method === ep.method && selectedEndpoint.path === ep.path;
                  return (
                    <button
                      key={`${ep.method}-${ep.path}`}
                      type="button"
                      aria-pressed={active}
                      aria-label={`${ep.label}: ${ep.method} ${ep.path}${active ? ", selected" : ""}`}
                      onClick={() => {
                        const nextData = getEndpointData(ep.method, ep.path);
                        onSelectEndpoint(
                          { method: ep.method, path: ep.path },
                          !nextData.body && activeTab === "body" ? "headers" : undefined,
                        );
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center gap-2 rounded px-3 text-xs transition-colors",
                        active
                          ? "bg-[var(--brand-accent-muted)] text-[var(--text-primary)]"
                          : "text-[var(--text-tertiary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)]",
                      )}
                    >
                      <span className={cn("rounded px-1.5 py-0.5 font-mono text-[10px] font-bold", METHOD_COLORS[ep.method])}>
                        {ep.method}
                      </span>
                      <span className="truncate font-mono">{ep.path}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

interface RequestBuilderProps {
  endpointData: EndpointData;
  selectedEndpoint: SelectedEndpoint;
  activeTab: RequestTab;
  loading: boolean;
  setActiveTab: Dispatch<SetStateAction<RequestTab>>;
  onSend: () => void;
}

export function RequestBuilder({
  endpointData,
  selectedEndpoint,
  activeTab,
  loading,
  setActiveTab,
  onSend,
}: Readonly<RequestBuilderProps>) {
  const hasBody = endpointData.body !== null;

  return (
    <div className="flex flex-col border-b border-[var(--border-primary)] bg-[var(--bg-deep)] lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-2 border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-2">
        <span className={cn("rounded px-2 py-0.5 font-mono text-xs font-bold", METHOD_COLORS[selectedEndpoint.method])}>
          {selectedEndpoint.method}
        </span>
        <input
          type="text"
          readOnly
          aria-label="API endpoint URL"
          value={`${SITE_CONFIG.api.baseUrl}${selectedEndpoint.path}`}
          className="flex-1 bg-transparent font-mono text-xs text-[var(--text-primary)] outline-none"
        />
        <button
          type="button"
          onClick={onSend}
          disabled={loading}
          className="flex min-h-11 items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-4 text-xs font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)] disabled:opacity-50"
        >
          {loading ? <Loader2 aria-hidden="true" className="h-3 w-3 animate-spin" /> : <Send aria-hidden="true" className="h-3 w-3" />}
          Send
        </button>
      </div>

      <div className="flex border-b border-[var(--border-primary)]">
        <button
          type="button"
          onClick={() => setActiveTab("headers")}
          aria-pressed={activeTab === "headers"}
          className={cn(
            "min-h-11 border-b-2 px-4 text-xs font-medium transition-colors",
            activeTab === "headers"
              ? "border-[var(--brand-accent)] text-[var(--text-primary)]"
              : "border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]",
          )}
        >
          Headers
        </button>
        {hasBody && (
          <button
            type="button"
            onClick={() => setActiveTab("body")}
            aria-pressed={activeTab === "body"}
            className={cn(
              "min-h-11 border-b-2 px-4 text-xs font-medium transition-colors",
              activeTab === "body"
                ? "border-[var(--brand-accent)] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]",
            )}
          >
            Body
          </button>
        )}
      </div>

      <div className="flex-1 overflow-auto p-3">
        <pre className="font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
          <code>{activeTab === "headers" || !hasBody ? endpointData.headers : endpointData.body}</code>
        </pre>
      </div>
    </div>
  );
}

interface ResponseViewerProps {
  endpointData: EndpointData;
  sent: boolean;
  loading: boolean;
  copied: boolean;
  responseTab: ResponseTab;
  setResponseTab: Dispatch<SetStateAction<ResponseTab>>;
  onCopy: () => void;
}

export function ResponseViewer({
  endpointData,
  sent,
  loading,
  copied,
  responseTab,
  setResponseTab,
  onCopy,
}: Readonly<ResponseViewerProps>) {
  return (
    <div className="flex flex-col bg-[var(--bg-deep)]">
      <div className="flex items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-2">
        <div role="status" aria-live="polite" className="contents">
          {sent ? (
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "rounded px-2 py-0.5 font-mono text-xs font-bold",
                  endpointData.status.startsWith("2")
                    ? "bg-[var(--status-success)]/10 text-[var(--status-success)]"
                    : "bg-[var(--status-error)]/10 text-[var(--status-error)]",
                )}
              >
                {endpointData.status}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-[var(--text-tertiary)]">
                <Clock aria-hidden="true" className="h-3 w-3" /> {endpointData.latency}
              </span>
            </div>
          ) : (
            <span className="text-xs text-[var(--text-tertiary)]">{loading ? "Sending..." : "No response yet"}</span>
          )}
        </div>
        {sent && (
          <button
            type="button"
            onClick={onCopy}
            aria-label={copied ? "Response copied" : "Copy response"}
            className="flex min-h-11 min-w-11 items-center gap-1 rounded px-3 text-xs text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            {copied ? (
              <Check aria-hidden="true" className="h-3 w-3 text-[var(--status-success)]" />
            ) : (
              <Copy aria-hidden="true" className="h-3 w-3" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>

      <div className="flex border-b border-[var(--border-primary)]">
        {(["body", "headers"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setResponseTab(tab)}
            aria-pressed={responseTab === tab}
            className={cn(
              "min-h-11 border-b-2 px-4 text-xs font-medium transition-colors",
              responseTab === tab
                ? "border-[var(--brand-accent)] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]",
            )}
          >
            {tab === "body" ? "Response Body" : "Response Headers"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-3">
        {sent ? (
          <pre className="font-mono text-xs leading-relaxed text-[var(--status-success)]/80">
            <code>
              {responseTab === "body"
                ? endpointData.response
                : `Content-Type: application/json\nX-Request-Id: req_8f4a2b1c\nX-RateLimit-Remaining: 4998\nX-Response-Time: ${endpointData.latency}\nCf-Ray: 8f2a-SJC`}
            </code>
          </pre>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <Play aria-hidden="true" className="mx-auto h-8 w-8 text-[var(--text-tertiary)]/30" />
              <p className="mt-2 text-xs text-[var(--text-tertiary)]">Send a request to see the response</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface QuickActionsProps {
  selectedEndpoint: SelectedEndpoint;
  onSelectEndpoint: (endpoint: SelectedEndpoint, nextTab?: RequestTab) => void;
}

export function QuickActions({ selectedEndpoint, onSelectEndpoint }: Readonly<QuickActionsProps>) {
  return (
    <>
      <span className="text-xs text-[var(--text-tertiary)]">Quick:</span>
      {[
        { method: "GET", path: "/v1/events" },
        { method: "POST", path: "/v1/events" },
        { method: "GET", path: "/v1/analytics/summary" },
      ].map((ep) => {
        const active = selectedEndpoint.method === ep.method && selectedEndpoint.path === ep.path;
        return (
          <button
            key={`${ep.method}-${ep.path}`}
            type="button"
            aria-pressed={active}
            onClick={() => onSelectEndpoint(ep)}
            className="flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--border-primary)] px-3 text-xs text-[var(--text-tertiary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)]"
          >
            <span className={cn("rounded px-1 py-0.5 font-mono text-[9px] font-bold", METHOD_COLORS[ep.method])}>{ep.method}</span>
            <span className="font-mono">{ep.path}</span>
            <ArrowRight aria-hidden="true" className="h-2.5 w-2.5" />
          </button>
        );
      })}
    </>
  );
}
