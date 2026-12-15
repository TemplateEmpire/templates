/* DEMO_CONTENT */
/*
 * Dashboard surface that renders demo seed data imported from a sibling
 * `*-data.ts` file (look for the import at the top of the source).
 * The data file carries the canonical replacement checklist; this page is
 * presentation only. Developers must replace seed data, plan limits, demo
 * counts, fake usernames, fake emails, and any plausible-looking metrics
 * before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useState } from "react";
import {
  Play, Zap, Clock, DollarSign, ChevronDown, ArrowRight,
  Copy, Check, ThumbsUp, ThumbsDown, Download, BarChart3, Loader2,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { MODELS, EXAMPLE_OUTPUTS, calculateWinner, wordCount, type ModelOutput } from "@/components/dashboard/model-comparison-data";
import { RadarMini } from "@/components/dashboard/RadarMini";
import { useManagedTimeout } from "@/hooks";
import { AIDisclosure } from "@/components/ui/ai-disclosure";

const EMPTY_MODEL_OUTPUT: ModelOutput = {
  text: "Output unavailable for this model. Add an output entry before publishing this comparison.",
  tokens: 0,
  latency: "-",
  cost: "-",
  quality: 0,
  coherence: 0,
  creativity: 0,
  accuracy: 0,
};

function getExampleOutput(modelId: string): ModelOutput {
  return EXAMPLE_OUTPUTS[modelId] ?? EMPTY_MODEL_OUTPUT;
}

export default function ModelComparisonPage() {
  const [leftModel, setLeftModel] = useState("aria-pro");
  const [rightModel, setRightModel] = useState("aria-reason");
  const [showResults, setShowResults] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [copiedSide, setCopiedSide] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const [ratings, setRatings] = useState<Record<string, "up" | "down">>({});
  const scheduleCompare = useManagedTimeout();
  const scheduleCopyReset = useManagedTimeout();

  const left = getExampleOutput(leftModel);
  const right = getExampleOutput(rightModel);

  const handleCompare = () => {
    setIsRunning(true);
    setShowResults(false);
    scheduleCompare(() => { setShowResults(true); setIsRunning(false); }, 1200);
  };

  const handleCopy = async (side: string, text: string) => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
    } catch {
      setCopiedSide(null);
      setCopyStatus("Copy failed. Your browser blocked clipboard access.");
      scheduleCopyReset(() => setCopyStatus(""), 2500);
      return;
    }
    setCopiedSide(side);
    setCopyStatus(`Copied response ${side} to clipboard.`);
    scheduleCopyReset(() => { setCopiedSide(null); setCopyStatus(""); }, 2000);
  };

  const toggleRating = (label: string, value: "up" | "down") => {
    setRatings((prev) => {
      if (prev[label] === value) { const { [label]: _unused, ...rest } = prev; return rest; }
      return { ...prev, [label]: value };
    });
  };
  const comparisonStatus = isRunning
    ? "Running comparison across models."
    : showResults
      ? "Model comparison results are ready."
      : "";

  return (
    <div className="space-y-6">
      <span className="sr-only" role="status" aria-live="polite">
        {[comparisonStatus, copyStatus].filter(Boolean).join(" ")}
      </span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">Model Comparison</h1>
          <p className="text-sm text-(--text-tertiary)">Run the same prompt across models and compare outputs side by side.</p>
          <p className="mt-1 text-xs font-medium text-(--brand-accent-text)">Outputs are AI-generated demo content; review before relying on them.</p>
          <div className="mt-3">
            <AIDisclosure variant="notice" />
          </div>
          {/* Until the developer wires real providers AND emits measured scores, the
              EXAMPLE_OUTPUTS values rendered below are illustrative seeds. The
              warning stays visible in both demo and production builds. Once the
              developer replaces EXAMPLE_OUTPUTS with real benchmarks, remove this
              badge as part of that change. */}
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-severity-warning/30 bg-severity-warning/10 px-2.5 py-0.5 text-xs text-severity-warning">
            <span className="h-1.5 w-1.5 rounded-full bg-severity-warning" />
            Illustrative demo scores, not real benchmarks
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-(--glass-10) px-3 py-2 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) md:min-h-9"><Download className="h-3.5 w-3.5" /> Export</button>
          <button type="button" onClick={handleCompare} disabled={isRunning} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-50">
            {isRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {isRunning ? "Running\u2026" : "Compare"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="compare-prompt" className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">Test Prompt</label>
          <span className="text-xs text-(--text-tertiary)">Sent to both models with identical parameters</span>
        </div>
        <textarea id="compare-prompt" rows={3} defaultValue={`Write a 100-word product description for ${SITE_CONFIG.name}, an AI-powered content creation platform. Highlight 4 key differentiators.`} className="w-full resize-none bg-transparent text-sm leading-relaxed text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {[
          { value: leftModel, onChange: setLeftModel, label: "Model A" },
          { value: rightModel, onChange: setRightModel, label: "Model B" },
        ].map((sel) => {
          const modelInfo = MODELS.find((m) => m.id === sel.value);
          return (
            <div key={sel.label} className="flex items-center gap-3 rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold" style={{ backgroundColor: modelInfo?.colorSoft, color: modelInfo?.color }}>{sel.label.slice(-1)}</span>
              <div className="relative flex-1">
                <select value={sel.value} onChange={(e) => sel.onChange(e.target.value)} className="w-full appearance-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-3 py-2 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none" aria-label={`Select ${sel.label}`}>
                  {MODELS.map((m) => (<option key={m.id} value={m.id}>{m.name} ({m.provider})</option>))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" />
              </div>
            </div>
          );
        })}
      </div>

      {isRunning && (
        <div className="flex items-center justify-center py-12" role="status" aria-live="polite">
          <div className="flex items-center gap-3 text-(--text-tertiary)"><Loader2 className="h-5 w-5 animate-spin" /><span className="text-sm">Running comparison across models\u2026</span></div>
        </div>
      )}

      {showResults && (
        <div className="grid gap-4 lg:grid-cols-2" aria-busy={isRunning}>
          {[
            { data: left, modelId: leftModel, label: "A" } as const,
            { data: right, modelId: rightModel, label: "B" } as const,
          ].map((side) => {
            const modelInfo = MODELS.find((m) => m.id === side.modelId);
            return (
              <div key={side.label} className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
                <div className="flex items-center gap-2 border-b border-(--glass-5) px-4 py-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold" style={{ backgroundColor: modelInfo?.colorSoft, color: modelInfo?.color }}>{side.label}</span>
                  <span className="text-sm font-medium text-(--text-primary)">{modelInfo?.name}</span>
                  <span className="text-xs text-(--text-tertiary)">{modelInfo?.provider}</span>
                  <div className="ml-auto flex items-center gap-1.5">
                    <button type="button" onClick={() => toggleRating(side.label, "up")} aria-label={`Rate response ${side.label} positively`} aria-pressed={ratings[side.label] === "up"} className={`inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-lg p-1.5 transition-colors ${ratings[side.label] === "up" ? "bg-severity-success/10 text-severity-success" : "text-(--text-tertiary) hover:text-(--text-secondary)"}`}><ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    <button type="button" onClick={() => toggleRating(side.label, "down")} aria-label={`Rate response ${side.label} negatively`} aria-pressed={ratings[side.label] === "down"} className={`inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-lg p-1.5 transition-colors ${ratings[side.label] === "down" ? "bg-severity-error/10 text-severity-error" : "text-(--text-tertiary) hover:text-(--text-secondary)"}`}><ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    <button type="button" onClick={() => handleCopy(side.label, side.data.text)} aria-label={`Copy response ${side.label}`} className="inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-lg p-1.5 text-(--text-tertiary) hover:text-(--text-secondary)">{copiedSide === side.label ? <Check className="h-3.5 w-3.5 text-severity-success" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}</button>
                  </div>
                </div>
                <div className="p-4"><p className="whitespace-pre-wrap text-sm leading-relaxed text-(--text-secondary)">{side.data.text}</p></div>
                <div className="flex flex-col gap-3 border-t border-(--glass-5) px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 text-xs text-(--text-tertiary)">
                    <span className="flex items-center gap-1"><Zap className="h-3 w-3" />{side.data.tokens} tokens</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{side.data.latency}</span>
                    <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{side.data.cost}</span>
                    <span>{wordCount(side.data.text)} words</span>
                  </div>
                  <div className="sm:ml-auto"><RadarMini scores={[side.data.quality, side.data.coherence, side.data.creativity, side.data.accuracy]} color={modelInfo?.color ?? "var(--model-blue)"} /></div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showResults && (
        <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
          <div className="mb-4 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-(--text-tertiary)" /><h2 className="font-semibold text-(--text-primary)">Quick Benchmark</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-(--glass-5) text-xs text-(--text-tertiary)"><th scope="col" className="pb-3 font-medium">Metric</th><th scope="col" className="pb-3 font-medium">Model A</th><th scope="col" className="pb-3 font-medium">Model B</th><th scope="col" className="pb-3 font-medium">Winner</th></tr></thead>
              <tbody className="text-(--text-secondary)">
                {[
                  { metric: "Tokens", a: left.tokens, b: right.tokens, lower: true },
                  { metric: "Latency", a: left.latency, b: right.latency, lower: true },
                  { metric: "Cost", a: left.cost, b: right.cost, lower: true },
                  { metric: "Word Count", a: wordCount(left.text), b: wordCount(right.text), lower: false },
                  { metric: "Quality", a: left.quality, b: right.quality, lower: false },
                  { metric: "Coherence", a: left.coherence, b: right.coherence, lower: false },
                  { metric: "Creativity", a: left.creativity, b: right.creativity, lower: false },
                  { metric: "Accuracy", a: left.accuracy, b: right.accuracy, lower: false },
                ].map((row) => {
                  const aNum = Number.parseFloat(String(row.a));
                  const bNum = Number.parseFloat(String(row.b));
                  const winner = calculateWinner(aNum, bNum, row.lower);
                  const leftModelInfo = MODELS.find((m) => m.id === leftModel);
                  const rightModelInfo = MODELS.find((m) => m.id === rightModel);
                  return (
                    <tr key={row.metric} className="border-b border-(--glass-5) last:border-0">
                      <th scope="row" className="py-3 text-left font-medium text-(--text-primary)">{row.metric}</th>
                      <td className={`py-3 font-mono text-xs ${winner === "A" ? "text-severity-success" : ""}`}>{row.a}</td>
                      <td className={`py-3 font-mono text-xs ${winner === "B" ? "text-severity-success" : ""}`}>{row.b}</td>
                      <td className="py-3">{winner === "Tie" ? <span className="text-xs text-(--text-tertiary)">Tie</span> : <span className="flex items-center gap-1 text-xs font-medium" style={{ color: winner === "A" ? leftModelInfo?.color : rightModelInfo?.color }}><ArrowRight className="h-3 w-3" />{winner === "A" ? leftModelInfo?.name : rightModelInfo?.name}</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-xl bg-(--bg-elevated) p-3">
            <div className="mb-2 text-xs font-medium text-(--text-tertiary)">Overall Score</div>
            <div className="flex items-center gap-3">
              {[{ id: leftModel, data: left, label: "A" }, { id: rightModel, data: right, label: "B" }].map((side) => {
                const modelInfo = MODELS.find((m) => m.id === side.id);
                const avg = (side.data.quality + side.data.coherence + side.data.creativity + side.data.accuracy) / 4;
                return (
                  <div key={side.label} className="flex flex-1 flex-col gap-1">
                    <div className="flex items-center justify-between text-xs"><span className="text-(--text-secondary)">{modelInfo?.name}</span><span className="font-mono font-bold" style={{ color: modelInfo?.color }}>{avg.toFixed(1)}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-(--glass-10)"><div className="h-full rounded-full transition-all" style={{ width: `${avg * 10}%`, backgroundColor: modelInfo?.color }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
