// ─── Dashboard static data & helpers ────────────────────────────────────────
// Extracted from page.tsx to keep the page under 400 lines.

import { useCallback, useRef, useState } from "react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

// ─── Accent lookup ──────────────────────────────────────────────────────────
export const ACCENT: Record<string, { bg: string; border: string; text: string }> = {
  "bg-critical": { bg: "bg-critical/15", border: "border-critical/30", text: "text-critical" },
  "bg-safe":     { bg: "bg-safe/15",     border: "border-safe/30",     text: "text-safe"     },
  "bg-info":     { bg: "bg-info/15",     border: "border-info/30",     text: "text-info"     },
  "bg-warning":  { bg: "bg-warning/15",  border: "border-warning/30",  text: "text-warning"  },
};

// ─── Animated counter hook (dashboard-internal) ─────────────────────────────
// Note: @/hooks/use-count-up exports a full-featured developer-facing version.
// This is a lightweight variant used only by dashboard KPI cards.
export function useStatCounter(end: number, duration = 1200): {
  callbackRef: (node: HTMLDivElement | null) => void;
  value: number;
} {
  const [value, setValue] = useState(0);
  const hasRun = useRef(false);
  const elRef = useRef<HTMLDivElement | null>(null);
  const ioRef = useRef<IntersectionObserver | null>(null);

  const callbackRef = useCallback((node: HTMLDivElement | null) => {
    // Cleanup previous observer
    if (ioRef.current) { ioRef.current.disconnect(); ioRef.current = null; }
    elRef.current = node;
    if (!node || hasRun.current) return;

    // Honour prefers-reduced-motion: snap to final value instead of animating.
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hasRun.current = true;
      setValue(end);
      return;
    }

    ioRef.current = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || hasRun.current) return;
        hasRun.current = true;
        ioRef.current?.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const progress = Math.min((now - t0) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(eased * end));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.3 },
    );
    ioRef.current.observe(node);
  }, [end, duration]);

  return { callbackRef, value };
}

// ─── Alert data ─────────────────────────────────────────────────────────────
export const RECENT_ALERTS = [
  { id: "ALT-4821", sev: "CRITICAL", source: "EDR",          msg: "Ransomware pre-cursor activity: WIN-PROD-07", time: "2m ago" },
  { id: "ALT-4820", sev: "HIGH",     source: "Network",      msg: "DNS tunneling detected from 10.0.2.14", time: "7m ago" },
  { id: "ALT-4819", sev: "HIGH",     source: "Cloud",        msg: "Unusual S3 bucket access pattern, 14GB read", time: "12m ago" },
  { id: "ALT-4818", sev: "MEDIUM",   source: "Identity",     msg: "Failed MFA attempts ×12: user.admin@example.com", time: "18m ago" },
  { id: "ALT-4817", sev: "MEDIUM",   source: "Firewall",     msg: "Outbound connection to known C2, port 4444", time: "23m ago" },
  { id: "ALT-4816", sev: "LOW",      source: "Threat Intel", msg: "New IOC feed: 847 indicators ingested", time: "31m ago" },
];

// ─── Deterministic histogram bars (sine-based) ─────────────────────────────
export const HISTOGRAM_BARS = Array.from({ length: 48 }, (_, i) => ({
  h:     Math.abs(Math.sin(i * 2.5 + 1.3) * Math.cos(i * 1.7) * 100),
  label: `${24 - Math.round(i / 2)}h ago`,
}));

// ─── Sparkline data per stat card (deterministic) ──────────────────────────
export const SPARK_THREATS  = [8, 12, 10, 14, 11, 15, 13, 17];
export const SPARK_BLOCKED  = [2100, 2300, 2450, 2200, 2600, 2500, 2700, 2847];
export const SPARK_HEALTH   = [99.1, 98.8, 99.0, 98.5, 98.9, 98.4, 98.0, 98.2];
export const SPARK_COMPLY   = [88, 89, 90, 91, 90, 92, 93, 94];

// ─── MITRE ATT&CK coverage rows ────────────────────────────────────────────
export const MITRE_TACTICS = [
  { tactic: "Initial Access",   pct: 100 },
  { tactic: "Execution",        pct: 98  },
  { tactic: "Persistence",      pct: 95  },
  { tactic: "Privilege Esc.",   pct: 92  },
  { tactic: "Lateral Movement", pct: 88  },
  { tactic: "Exfiltration",     pct: 96  },
];

// ─── Threat origin rows ────────────────────────────────────────────────────
// DEMO_CONTENT: sovereign-state attribution is a defamation / diplomatic risk
// — generic regional buckets only. Replace with your own attribution model
// (and substantiate it) before publishing.
export const THREAT_ORIGINS = [
  { country: "East Europe",       pct: 34, flag: "\u{1F30D}" },
  { country: "East Asia",         pct: 28, flag: "\u{1F30F}" },
  { country: "Anonymised / VPN",  pct: 18, flag: "\u{1F310}" },
  { country: "Middle East",       pct: 12, flag: "\u{1F30D}" },
  { country: "Other",             pct: 8,  flag: "\u{1F30D}" },
];

// ─── Severity distribution ─────────────────────────────────────────────────
export const SEVERITY_DONUT_DATA = [
  { name: "Critical", value: 29 },
  { name: "High",     value: 59 },
  { name: "Medium",   value: 94 },
  { name: "Low",      value: 65 },
];

export const SEVERITY_LEGEND = [
  { label: "Critical", count: 29, pct: 12, color: "bg-critical" },
  { label: "High", count: 59, pct: 24, color: "bg-high" },
  { label: "Medium", count: 94, pct: 38, color: "bg-warning" },
  { label: "Low", count: 65, pct: 26, color: "bg-safe" },
];

// ─── Risk heatmap cells (row-major: High→Low likelihood, Low→High impact) ─
export const RISK_HEATMAP = [
  // High likelihood
  { count: 8,  level: "Medium",   bg: "bg-warning/15", border: "border-warning/20", text: "text-warning" },
  { count: 5,  level: "High",     bg: "bg-high/15",    border: "border-high/20",    text: "text-high" },
  { count: 3,  level: "Critical", bg: "bg-critical/15", border: "border-critical/20", text: "text-critical" },
  // Medium likelihood
  { count: 12, level: "Low",      bg: "bg-safe/10",    border: "border-safe/20",    text: "text-safe" },
  { count: 14, level: "Medium",   bg: "bg-warning/15", border: "border-warning/20", text: "text-warning" },
  { count: 7,  level: "High",     bg: "bg-high/15",    border: "border-high/20",    text: "text-high" },
  // Low likelihood
  { count: 22, level: "Info",     bg: "bg-muted/30",   border: "border-border",     text: "text-muted-foreground" },
  { count: 18, level: "Low",      bg: "bg-safe/10",    border: "border-safe/20",    text: "text-safe" },
  { count: 9,  level: "Medium",   bg: "bg-warning/15", border: "border-warning/20", text: "text-warning" },
];
