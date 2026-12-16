"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy, RefreshCw, Save } from "lucide-react";
import { SITE } from "@/lib/site";

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Tokyo",
  "Australia/Sydney",
];

const DEMO_API_KEY = "dsp_live_sk_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6";

export function FleetSettingsForm() {
  const [fleetName, setFleetName] = useState(`${SITE.name} Fleet #1`);
  const [timezone, setTimezone] = useState("America/New_York");
  const [fuelThreshold, setFuelThreshold] = useState(20);
  const [inactiveThreshold, setInactiveThreshold] = useState(30);
  const [apiKey] = useState(DEMO_API_KEY);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleCopyKey() {
    navigator.clipboard.writeText(apiKey).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6" aria-label="Fleet settings">
      {/* Fleet name */}
      <div className="space-y-1.5">
        <label
          htmlFor="fleet-name"
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          Fleet Name
        </label>
        <input
          id="fleet-name"
          type="text"
          value={fleetName}
          onChange={(e) => setFleetName(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)] transition-shadow"
          placeholder="My Fleet"
          required
        />
      </div>

      {/* Timezone */}
      <div className="space-y-1.5">
        <label
          htmlFor="timezone"
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          Timezone
        </label>
        <select
          id="timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)] transition-shadow"
        >
          {TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>{tz}</option>
          ))}
        </select>
      </div>

      {/* Alert thresholds */}
      <div className="space-y-4">
        <p className="text-sm font-medium text-[var(--text-primary)]">Alert Thresholds</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[var(--border-subtle)] p-4 bg-[var(--bg-elevated)]">
          {/* Fuel */}
          <div className="space-y-1.5">
            <label
              htmlFor="fuel-threshold"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Low Fuel Alert (%)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="fuel-threshold"
                type="range"
                min={5}
                max={50}
                step={5}
                value={fuelThreshold}
                onChange={(e) => setFuelThreshold(Number(e.target.value))}
                className="flex-1 accent-[var(--accent)]"
                aria-valuenow={fuelThreshold}
                aria-valuemin={5}
                aria-valuemax={50}
              />
              <span className="font-mono text-sm text-[var(--text-primary)] w-8 text-right">{fuelThreshold}%</span>
            </div>
          </div>
          {/* Inactive */}
          <div className="space-y-1.5">
            <label
              htmlFor="inactive-threshold"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Inactivity Alert (min)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="inactive-threshold"
                type="range"
                min={10}
                max={120}
                step={10}
                value={inactiveThreshold}
                onChange={(e) => setInactiveThreshold(Number(e.target.value))}
                className="flex-1 accent-[var(--accent)]"
                aria-valuenow={inactiveThreshold}
                aria-valuemin={10}
                aria-valuemax={120}
              />
              <span className="font-mono text-sm text-[var(--text-primary)] w-10 text-right">{inactiveThreshold}m</span>
            </div>
          </div>
        </div>
      </div>

      {/* API Key */}
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-[var(--text-primary)]">API Key</p>
        <p className="text-xs text-[var(--text-tertiary)]">
          Use this key to authenticate with the {SITE.name} REST API.
        </p>
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2.5 overflow-hidden">
            <span className="font-mono text-xs text-[var(--text-secondary)] truncate select-all">
              {apiKey}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleCopyKey}
            aria-label={copied ? "Copied" : "Copy API key"}
          >
            {copied ? <Check className="size-4 text-[var(--status-delivered-text)]" /> : <Copy className="size-4" />}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Regenerate API key"
          >
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </div>

      {/* Save */}
      <div className="flex justify-end pt-2">
        <Button type="submit" variant="default" className="gap-2">
          {saved
            ? <><Check className="size-4" aria-hidden="true" /> Saved</>
            : <><Save className="size-4" aria-hidden="true" /> Save Settings</>
          }
        </Button>
      </div>
    </form>
  );
}
