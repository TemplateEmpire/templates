"use client";


import { Sliders, ChevronDown, Check } from "lucide-react";
import { MODELS, PRESETS } from "@/components/dashboard/prompt-builder-data";

interface PromptParametersSidebarProps {
  model: string;
  onModelChange: (v: string) => void;
  temperature: number;
  onTemperatureChange: (v: number) => void;
  maxTokens: number;
  onMaxTokensChange: (v: number) => void;
  topP: number;
  onTopPChange: (v: number) => void;
  freqPenalty: number;
  onFreqPenaltyChange: (v: number) => void;
  totalInputTokens: number;
}

export function PromptParametersSidebar({
  model, onModelChange,
  temperature, onTemperatureChange,
  maxTokens, onMaxTokensChange,
  topP, onTopPChange,
  freqPenalty, onFreqPenaltyChange,
  totalInputTokens,
}: PromptParametersSidebarProps) {
  return (
    <div className="w-full shrink-0 overflow-y-auto rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4 lg:w-[300px]">
      <div className="mb-4 flex items-center gap-2">
        <Sliders className="h-4 w-4 text-(--text-tertiary)" />
        <h2 className="text-sm font-semibold text-(--text-primary)">Parameters</h2>
      </div>

      {/* Token Budget Bar */}
      <div className="mb-5 rounded-xl bg-(--bg-elevated) p-3">
        <div className="mb-1 flex items-center justify-between text-xs text-(--text-tertiary)">
          <span>Input tokens</span>
          <span>~{totalInputTokens} / {maxTokens}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-(--glass-10)">
          <div
            className="h-full rounded-full bg-(--brand-accent) transition-all"
            style={{ width: `${Math.min((totalInputTokens / maxTokens) * 100, 100)}%` }}
          />
        </div>
      </div>

      <div className="space-y-5">
        {/* Model */}
        <div>
          <label htmlFor="model-select" className="mb-1.5 block text-xs font-medium text-(--text-tertiary)">Model</label>
          <div className="relative">
            <select
              id="model-select"
              value={model}
              onChange={(e) => onModelChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-3 py-2 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none"
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" />
          </div>
        </div>

        {/* Temperature */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="temperature" className="text-xs font-medium text-(--text-tertiary)">Temperature</label>
            <span className="rounded bg-(--bg-elevated) px-1.5 py-0.5 text-xs font-mono text-(--text-secondary)">{temperature.toFixed(1)}</span>
          </div>
          <input id="temperature" type="range" min="0" max="2" step="0.1" value={temperature} onChange={(e) => onTemperatureChange(Number.parseFloat(e.target.value))} className="min-h-6 w-full accent-(--brand-accent)" />
          <div className="mt-1 flex justify-between text-xs text-(--text-tertiary)"><span>Precise</span><span>Creative</span></div>
        </div>

        {/* Max Tokens */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="max-tokens" className="text-xs font-medium text-(--text-tertiary)">Max Tokens</label>
            <span className="rounded bg-(--bg-elevated) px-1.5 py-0.5 text-xs font-mono text-(--text-secondary)">{maxTokens}</span>
          </div>
          <input id="max-tokens" type="range" min="128" max="4096" step="128" value={maxTokens} onChange={(e) => onMaxTokensChange(Number.parseInt(e.target.value, 10))} className="min-h-6 w-full accent-(--brand-accent)" />
        </div>

        {/* Top P */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="top-p" className="text-xs font-medium text-(--text-tertiary)">Top P</label>
            <span className="rounded bg-(--bg-elevated) px-1.5 py-0.5 text-xs font-mono text-(--text-secondary)">{topP.toFixed(2)}</span>
          </div>
          <input id="top-p" type="range" min="0" max="1" step="0.05" value={topP} onChange={(e) => onTopPChange(Number.parseFloat(e.target.value))} className="min-h-6 w-full accent-(--brand-accent)" />
        </div>

        {/* Frequency Penalty */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="freq-penalty" className="text-xs font-medium text-(--text-tertiary)">Freq. Penalty</label>
            <span className="rounded bg-(--bg-elevated) px-1.5 py-0.5 text-xs font-mono text-(--text-secondary)">{freqPenalty.toFixed(1)}</span>
          </div>
          <input id="freq-penalty" type="range" min="0" max="2" step="0.1" value={freqPenalty} onChange={(e) => onFreqPenaltyChange(Number.parseFloat(e.target.value))} className="min-h-6 w-full accent-(--brand-accent)" />
        </div>
      </div>

      {/* Presets */}
      <div className="mt-6 border-t border-(--glass-5) pt-4">
        <p className="mb-2 text-xs font-medium text-(--text-tertiary)">Quick Presets</p>
        <div className="space-y-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              aria-pressed={temperature === p.temp && topP === p.topP}
              onClick={() => { onTemperatureChange(p.temp); onTopPChange(p.topP); }}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors ${
                temperature === p.temp && topP === p.topP
                  ? "border-(--brand-accent)/30 bg-(--brand-accent)/5"
                  : "border-(--glass-10) hover:border-(--glass-20)"
              }`}
            >
              <div>
                <span className="text-xs font-medium text-(--text-primary)">{p.label}</span>
                <p className="text-xs text-(--text-tertiary)">{p.desc}</p>
              </div>
              {temperature === p.temp && topP === p.topP && (
                <Check className="h-3.5 w-3.5 text-(--brand-accent-text)" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
