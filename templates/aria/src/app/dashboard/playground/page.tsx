/* DEMO_CONTENT */
/*
 * Dashboard surface: renders demo seed data imported from a sibling
 * `*-data.ts` file (look for the import at the top of the source).
 * The data file carries the canonical replacement checklist; this page is
 * presentation only. Developers must replace seed data, plan limits, demo
 * counts, fake usernames, fake emails, and any plausible-looking metrics
 * before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useState } from "react";
import {
  Play, Copy, Check,
  Save, RotateCcw, Loader2, BookOpen, ExternalLink,
} from "lucide-react";
import { SAMPLE_REQUEST, SAMPLE_RESPONSE } from "@/components/dashboard/playground-data";
import { EndpointSelect, PlaygroundTabs, ResponseStats, type PlaygroundTab } from "@/components/dashboard/PlaygroundControls";
import { PlaygroundSidebar } from "@/components/dashboard/PlaygroundSidebar";
import { PlaygroundResponsePanel } from "@/components/dashboard/PlaygroundResponsePanel";
import { PlaygroundCodePanel } from "@/components/dashboard/PlaygroundCodePanel";
import { useManagedTimeout } from "@/hooks";
import { AIDisclosure } from "@/components/ui/ai-disclosure";

export default function PlaygroundPage() {
  const [activeEndpoint, setActiveEndpoint] = useState(0);
  const [requestBody, setRequestBody] = useState(SAMPLE_REQUEST);
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const [tab, setTab] = useState<PlaygroundTab>("request");
  const scheduleRunComplete = useManagedTimeout();
  const scheduleCopyReset = useManagedTimeout();

  const handleRun = () => {
    setLoading(true);
    setTab("response");
    scheduleRunComplete(() => {
      setResponse(SAMPLE_RESPONSE);
      setLoading(false);
    }, 1500);
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
    } catch {
      setCopied(null);
      setCopyStatus("Copy failed. Your browser blocked clipboard access.");
      scheduleCopyReset(() => setCopyStatus(""), 2500);
      return;
    }
    setCopied(key);
    setCopyStatus("Copied to clipboard.");
    scheduleCopyReset(() => { setCopied(null); setCopyStatus(""); }, 2000);
  };

  const handleReset = () => {
    setRequestBody(SAMPLE_REQUEST);
    setResponse(null);
    setTab("request");
  };

  return (
    <div className="space-y-6">
      <span className="sr-only" role="status" aria-live="polite">{copyStatus}</span>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">API Playground</h1>
          <p className="text-sm text-(--text-tertiary)">
            Test API endpoints, view responses, and generate code snippets. <span className="font-medium text-(--brand-accent-text)">Responses are AI-generated.</span>
          </p>
          <div className="mt-3">
            <AIDisclosure variant="notice" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a href="/docs/" className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-(--glass-10) px-3 py-1.5 text-xs text-(--text-secondary) transition-colors hover:border-(--glass-20) md:min-h-9">
            <BookOpen className="h-3 w-3" />
            API Docs
          </a>
          <button type="button" className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-(--glass-10) px-3 py-1.5 text-xs text-(--text-secondary) transition-colors hover:border-(--glass-20) md:min-h-9">
            <ExternalLink className="h-3 w-3" />
            Open in IDE
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-4">
        <PlaygroundSidebar activeEndpoint={activeEndpoint} onSelectEndpoint={setActiveEndpoint} />

        {/* Main Area */}
        <div className="space-y-4 xl:col-span-3">
          {/* Request Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4 sm:flex-row sm:items-center">
            <EndpointSelect activeEndpoint={activeEndpoint} onSelectEndpoint={setActiveEndpoint} />
            <div className="flex items-center gap-2">
              <button type="button" onClick={handleRun} disabled={loading} className="flex min-h-11 items-center gap-1.5 rounded-xl bg-(--brand-accent) px-5 py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-50" aria-label="Send request">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                {loading ? "Running..." : "Send"}
              </button>
              <button type="button" onClick={() => handleCopy(requestBody, "req")} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-(--glass-10) p-2.5 text-(--text-tertiary) hover:border-(--glass-20) hover:text-(--text-secondary)" aria-label="Copy request body">
                {copied === "req" ? <Check className="h-4 w-4 text-severity-success" /> : <Copy className="h-4 w-4" />}
              </button>
              <button type="button" className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-(--glass-10) p-2.5 text-(--text-tertiary) hover:border-(--glass-20) hover:text-(--text-secondary)" aria-label="Save request"><Save className="h-4 w-4" /></button>
              <button type="button" onClick={handleReset} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-(--glass-10) p-2.5 text-(--text-tertiary) hover:border-(--glass-20) hover:text-(--text-secondary)" aria-label="Reset request body"><RotateCcw className="h-4 w-4" /></button>
            </div>
          </div>

          {/* Tabs */}
          <PlaygroundTabs tab={tab} response={response} onChange={setTab} />

          {/* Request Body */}
          {tab === "request" && (
            <div id="playground-panel-request" role="tabpanel" aria-labelledby="playground-tab-request" className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
              <div className="flex items-center justify-between border-b border-(--glass-5) px-4 py-3">
                <span className="text-xs font-medium text-(--text-secondary)">Request Body (JSON)</span>
                <span className="rounded-md bg-severity-info/10 px-1.5 py-0.5 text-xs font-medium text-severity-info">application/json</span>
              </div>
              <textarea value={requestBody} onChange={(e) => setRequestBody(e.target.value)} spellCheck={false} aria-label="Request body (JSON)" className="h-80 w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-(--text-primary) focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)" />
            </div>
          )}

          {tab === "response" && <PlaygroundResponsePanel panelId="playground-panel-response" labelledBy="playground-tab-response" loading={loading} response={response} copied={copied} onCopy={handleCopy} />}
          {tab === "code" && <div id="playground-panel-code" role="tabpanel" aria-labelledby="playground-tab-code"><PlaygroundCodePanel onCopy={handleCopy} copied={copied} /></div>}

          {/* Response Stats */}
          {response && <ResponseStats />}
        </div>
      </div>
    </div>
  );
}
