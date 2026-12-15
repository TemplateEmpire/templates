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

import { useState, useEffect, useRef } from "react";
import {
  Play, RotateCcw, Save, History, Check, Loader2, Hash,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { MODELS, EXAMPLE_OUTPUT, estimateTokens } from "@/components/dashboard/prompt-builder-data";
import { PromptHistoryPanel } from "@/components/dashboard/PromptHistoryPanel";
import { PromptOutputPanel } from "@/components/dashboard/PromptOutputPanel";
import { PromptParametersSidebar } from "@/components/dashboard/PromptParametersSidebar";
import { useManagedTimeout, useMotionPreference } from "@/hooks";
import { AIDisclosure } from "@/components/ui/ai-disclosure";

export default function PromptBuilderPage() {
  const historyPanelId = "prompt-builder-history-panel";
  const [model, setModel] = useState<string>(MODELS[0]);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [topP, setTopP] = useState(0.9);
  const [freqPenalty, setFreqPenalty] = useState(0);
  const [showOutput, setShowOutput] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [saved, setSaved] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState(
    `You are ${SITE_CONFIG.name}, an AI writing assistant that specializes in marketing and product copy. Write in a professional yet approachable tone. Always include concrete examples and data points.`
  );
  const [userPrompt, setUserPrompt] = useState(
    "Write a product description for an AI-powered analytics dashboard. Target audience: data team leads at mid-market SaaS companies. Include 4 key feature highlights and a CTA."
  );
  const streamRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduleCopyReset = useManagedTimeout();
  const scheduleSavedReset = useManagedTimeout();
  const { motionEnabled } = useMotionPreference();

  const systemTokens = estimateTokens(systemPrompt);
  const userTokens = estimateTokens(userPrompt);
  const totalInputTokens = systemTokens + userTokens;

  const handleRun = () => {
    if (streamRef.current) {
      clearTimeout(streamRef.current);
      streamRef.current = null;
    }
    setShowOutput(true);
    setIsStreaming(true);
    setStreamedText("");
    if (!motionEnabled) {
      setStreamedText(EXAMPLE_OUTPUT);
      setIsStreaming(false);
      return;
    }
    let i = 0;
    const stream = () => {
      if (i < EXAMPLE_OUTPUT.length) {
        setStreamedText(EXAMPLE_OUTPUT.slice(0, i + 3));
        i += 3;
        streamRef.current = setTimeout(stream, 12);
      } else {
        setStreamedText(EXAMPLE_OUTPUT);
        setIsStreaming(false);
        streamRef.current = null;
      }
    };
    stream();
  };

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(streamedText || EXAMPLE_OUTPUT);
    } catch {
      setCopied(false);
      setCopyStatus("Copy failed. Your browser blocked clipboard access.");
      scheduleCopyReset(() => setCopyStatus(""), 3000);
      return;
    }
    setCopied(true);
    setCopyStatus("Prompt output copied.");
    scheduleCopyReset(() => {
      setCopied(false);
      setCopyStatus("");
    }, 2000);
  };
  const handleSave = () => { setSaved(true); scheduleSavedReset(() => setSaved(false), 2000); };
  const handleReset = () => {
    if (streamRef.current) {
      clearTimeout(streamRef.current);
      streamRef.current = null;
    }
    setShowOutput(false);
    setStreamedText("");
    setIsStreaming(false);
  };


  useEffect(() => {
    return () => { if (streamRef.current) clearTimeout(streamRef.current); };
  }, []);

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">Prompt Builder</h1>
          <p className="text-sm text-(--text-tertiary)">
            Craft, test, and iterate on prompts. <span className="font-medium text-(--brand-accent-text)">Output is AI-generated.</span>
          </p>
          <div className="mt-3">
            <AIDisclosure variant="notice" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setShowHistory(!showHistory)} aria-expanded={showHistory} aria-controls={historyPanelId} className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition-colors md:min-h-9 ${showHistory ? "border-(--brand-accent)/30 bg-(--brand-accent)/10 text-(--brand-accent-text)" : "border-(--glass-10) text-(--text-secondary) hover:border-(--glass-20)"}`}>
            <History className="h-3.5 w-3.5" /> History
          </button>
          <button type="button" onClick={handleSave} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-(--glass-10) px-3 py-2 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) md:min-h-9">
            {saved ? <Check className="h-3.5 w-3.5 text-severity-success" /> : <Save className="h-3.5 w-3.5" />}
            {saved ? "Saved!" : "Save"}
          </button>
          <button type="button" onClick={handleReset} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-(--glass-10) px-3 py-2 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) md:min-h-9">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button type="button" onClick={handleRun} disabled={isStreaming} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-50">
            {isStreaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {isStreaming ? "Generating…" : "Run"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-1 lg:min-h-0 lg:flex-row">
        <div className="flex flex-col gap-4 lg:flex-row lg:min-h-0 lg:flex-1 lg:gap-6">
          <PromptHistoryPanel visible={showHistory} panelId={historyPanelId} />

          {/* Input / Output Split */}
          <div className="flex min-h-0 flex-1 flex-col gap-4">
            {/* System Prompt */}
            <div className="flex flex-col rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="system" className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">System Prompt</label>
                <span className="flex items-center gap-1 text-xs text-(--text-tertiary)"><Hash className="h-3 w-3" /> ~{systemTokens} tokens</span>
              </div>
              <textarea id="system" rows={3} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} className="flex-1 resize-none bg-transparent text-sm leading-relaxed text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)" />
            </div>

            {/* User Prompt */}
            <div className="flex flex-1 flex-col rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="user" className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">User Prompt</label>
                <span className="flex items-center gap-1 text-xs text-(--text-tertiary)"><Hash className="h-3 w-3" /> ~{userTokens} tokens</span>
              </div>
              <textarea id="user" value={userPrompt} onChange={(e) => setUserPrompt(e.target.value)} className="flex-1 resize-none bg-transparent text-sm leading-relaxed text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)" placeholder="Type your prompt here..." />
            </div>

            {showOutput && (
              <PromptOutputPanel streamedText={streamedText} isStreaming={isStreaming} totalInputTokens={totalInputTokens} onCopy={handleCopy} onSave={handleSave} copied={copied} copyStatus={copyStatus} />
            )}
          </div>
        </div>

        <PromptParametersSidebar
          model={model} onModelChange={setModel}
          temperature={temperature} onTemperatureChange={setTemperature}
          maxTokens={maxTokens} onMaxTokensChange={setMaxTokens}
          topP={topP} onTopPChange={setTopP}
          freqPenalty={freqPenalty} onFreqPenaltyChange={setFreqPenalty}
          totalInputTokens={totalInputTokens}
        />
      </div>
    </div>
  );
}
