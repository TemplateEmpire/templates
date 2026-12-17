"use client";

import { MotionDiv } from "@/lib/motion";
import {
  AlertTriangle, Shield, Activity, CheckSquare,
  TrendingUp, TrendingDown, Clock, Eye,
} from "lucide-react";
import { memo, useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";

const Sparkline = dynamic(() => import("./_components/recharts-widgets").then(m => ({ default: m.Sparkline })), { ssr: false });
const SeverityDonut = dynamic(() => import("./_components/recharts-widgets").then(m => ({ default: m.SeverityDonut })), { ssr: false });

import {
  ACCENT, useStatCounter,
  RECENT_ALERTS, HISTOGRAM_BARS,
  SPARK_THREATS, SPARK_BLOCKED, SPARK_HEALTH, SPARK_COMPLY,
  MITRE_TACTICS, THREAT_ORIGINS,
  SEVERITY_DONUT_DATA, SEVERITY_LEGEND, RISK_HEATMAP,
} from "./_components/dashboard-data";
import { SEV_BADGE } from "@/lib/severity";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

/* Sparkline and SeverityDonut lazy-loaded from _components/recharts-widgets.tsx */

function StatCard({
  label, numericValue, displaySuffix, displayPrefix, delta, deltaDir,
  icon: Icon, accentClass, delay, sparkData, accentToken,
}: {
  label: string; numericValue: number; displaySuffix?: string; displayPrefix?: string;
  delta: string; deltaDir: "up" | "down";
  icon: React.ElementType; accentClass: string; delay: number;
  sparkData: number[]; accentToken: string;
}) {
  const accent = ACCENT[accentClass] ?? ACCENT["bg-info"]!;
  const { callbackRef, value: countValue } = useStatCounter(numericValue, 1400);

  return (
    <MotionDiv
      whileInView={{ opacity: 1, y: 0 }}
      initial={{ y: 24, opacity: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      viewport={{ once: true }}
      className="relative overflow-hidden rounded-xl border border-border bg-card p-5 group hover:border-border/80 transition-colors"
    >
      {/* Top accent bar — compositor-friendly scaleX reveal */}
      <div className={`absolute top-0 left-0 h-0.5 w-full origin-left ${accentClass}`}
        style={{ animation: `grow-width 0.8s ${delay + 0.3}s ease-out both` }}
      />

      <div className="flex items-start justify-between mb-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${accent.bg} ${accent.border}`}>
          <Icon className={`h-4.5 w-4.5 ${accent.text}`} />
        </div>
        <Sparkline data={sparkData} color={accentToken} />
      </div>

      <div ref={callbackRef} className="text-2xl font-bold font-mono text-foreground tabular-nums">
        {displayPrefix}{countValue.toLocaleString("en-US")}{displaySuffix}
      </div>

      <div className="flex items-center justify-between mt-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={`flex items-center gap-0.5 text-xs font-mono ${deltaDir === "up" ? "text-critical" : "text-safe"}`}>
          {deltaDir === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {delta}
        </span>
      </div>
    </MotionDiv>
  );
}

function LiveTicker() {
  const [time, setTime] = useState<Date | null>(null);
  useEffect(() => {
    let t = setInterval(() => setTime(new Date()), 1000);
    const onVis = () => {
      if (document.hidden) { clearInterval(t); }
      else { setTime(new Date()); t = setInterval(() => setTime(new Date()), 1000); }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (
    <span className="font-mono text-xs text-info tabular-nums" suppressHydrationWarning>
      {time ? time.toLocaleTimeString("en-US", { hour12: false, timeZone: "UTC" }) : "--:--:--"} UTC
    </span>
  );
}

const HISTOGRAM_TOTAL = HISTOGRAM_BARS.reduce((sum, bar) => sum + Math.round(bar.h * 18), 0);
const HISTOGRAM_PEAK = HISTOGRAM_BARS.reduce((top, bar) => (bar.h > top.h ? bar : top), HISTOGRAM_BARS[0] ?? { h: 0, label: "" });
const HISTOGRAM_SUMMARY = `Detection activity over the last 24 hours: about ${HISTOGRAM_TOTAL.toLocaleString("en-GB")} events in total, peaking at about ${Math.round(HISTOGRAM_PEAK.h * 18).toLocaleString("en-GB")} events ${HISTOGRAM_PEAK.label}.`;

const HistogramBar = memo(function HistogramBar({ h, index, label, isHovered, onHover, onLeave }: {
  h: number; index: number; label: string; isHovered: boolean;
  onHover: () => void; onLeave: () => void;
}) {
  const isCritical = h > 80;
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting) { setVisible(true); io.disconnect(); } },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // Bars are too narrow to be tap or keyboard targets, so the chart is one
    // labelled image (see the container) and hovering only shows a readout.
    <div
      ref={ref}
      title={`${label}: ~${Math.round(h * 18)} events`}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className="flex h-full flex-1 items-end cursor-crosshair"
    >
      <span
        aria-hidden="true"
        className="block w-full rounded-sm origin-bottom"
        style={{
        // Fixed final height; animate the GPU-composited transform scaleY
        // (origin-bottom) rather than the `height` property so entrance is
        // off the main thread. Visually identical to the prior height tween.
        height: `${Math.max(8, h).toFixed(4)}%`,
        transform: visible ? "scaleY(1)" : "scaleY(0)",
        transition: `transform 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${index * 15}ms, background-color 75ms`,
        backgroundColor: isCritical
          ? (isHovered ? "var(--critical)" : "color-mix(in srgb, var(--critical) 60%, transparent)")
          : (isHovered ? "var(--info)" : "color-mix(in srgb, var(--info) 30%, transparent)"),
        }}
      />
    </div>
  );
});

function AnimatedBar({ pct, gradient, delay = 0 }: { pct: number; gradient: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting) { setVisible(true); io.disconnect(); } },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-1.5 rounded-full bg-muted overflow-hidden">
      {/* Fixed final width; animate the GPU-composited transform scaleX
          (origin-left) rather than the `width` property so the fill entrance
          is off the main thread. Visually identical to the prior width tween. */}
      <div className={`h-full rounded-full origin-left ${gradient}`} style={{
        width: `${pct}%`,
        transform: visible ? "scaleX(1)" : "scaleX(0)",
        transition: `transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }} />
    </div>
  );
}

export default function DashboardOverview() {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  return (
    <div className="p-6 space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Security Overview</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Real-time threat posture · <LiveTicker /></p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safe opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-safe" />
          </span>
          <span className="text-xs text-safe font-mono">All systems operational</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Active threats" numericValue={17} delta="+3 today" deltaDir="up"
          icon={AlertTriangle} accentClass="bg-critical" accentToken="critical"
          delay={0} sparkData={SPARK_THREATS}
        />
        <StatCard
          label="Blocked (24h)" numericValue={2847} displaySuffix="" delta="+12%" deltaDir="down"
          icon={Shield} accentClass="bg-safe" accentToken="safe"
          delay={0.05} sparkData={SPARK_BLOCKED}
        />
        <StatCard
          label="Endpoints healthy" numericValue={98} displaySuffix=".2%" delta="-0.3%" deltaDir="up"
          icon={Activity} accentClass="bg-info" accentToken="info"
          delay={0.1} sparkData={SPARK_HEALTH}
        />
        <StatCard
          label="Compliance score" numericValue={94} displaySuffix="/100" delta="+2 pts" deltaDir="down"
          icon={CheckSquare} accentClass="bg-warning" accentToken="warning"
          delay={0.15} sparkData={SPARK_COMPLY}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Live alert stream */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-critical opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-critical" />
              </span>
              <h2 className="text-sm font-semibold">Live Alerts</h2>
            </div>
            <span className="text-xs text-muted-foreground">17 active</span>
          </div>
          <div className="divide-y divide-border">
            {RECENT_ALERTS.map((alert, i) => (
              <MotionDiv
                key={alert.id}
                initial={{ x: -8, opacity: 0 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                viewport={{ once: true }}
                className="flex items-start gap-3 px-5 py-3 hover:bg-muted/50 transition-colors cursor-pointer group"
              >
                <span className={`${SEV_BADGE[alert.sev]} text-[10px] rounded px-1.5 py-0.5 font-mono font-semibold shrink-0 mt-0.5`}>
                  {alert.sev}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-foreground truncate group-hover:text-foreground transition-colors">{alert.msg}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{alert.id} · {alert.source}</div>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                  <Clock className="h-3 w-3" />
                  {alert.time}
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Threat summary sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">MITRE ATT&CK Coverage</h3>
              <span className="text-xs text-info font-mono">97%</span>
            </div>
            <div className="space-y-2.5">
              {MITRE_TACTICS.map((row, i) => (
                <div key={row.tactic}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{row.tactic}</span>
                    <span className="text-foreground font-mono">{row.pct}%</span>
                  </div>
                  <AnimatedBar pct={row.pct} gradient="bg-gradient-to-r from-info to-safe" delay={i * 80} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold mb-3">Top Threat Origins</h3>
            <div className="space-y-2">
              {THREAT_ORIGINS.map((row, i) => (
                <div key={row.country} className="flex items-center gap-2 text-xs">
                  <span>{row.flag}</span>
                  <span className="flex-1 text-muted-foreground">{row.country}</span>
                  <div className="w-20">
                    <AnimatedBar pct={(row.pct / 34) * 100} gradient="bg-critical/60" delay={i * 60} />
                  </div>
                  <span className="font-mono text-foreground w-7 text-right">{row.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Severity Distribution + Risk Heatmap ────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Severity Donut */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Severity Distribution</h2>
          <div className="flex items-center gap-8">
            <div className="relative h-32 w-32 shrink-0">
              <SeverityDonut
                data={SEVERITY_DONUT_DATA}
                colors={["var(--critical)", "var(--high)", "var(--warning)", "var(--safe)"]}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-foreground tabular-nums">247</span>
                <span className="text-[10px] text-muted-foreground">Active</span>
              </div>
            </div>
            <div className="space-y-2 flex-1">
              {SEVERITY_LEGEND.map((s) => (
                <div key={s.label} className="flex items-center gap-2 text-xs">
                  <span className={`h-2 w-2 rounded-full ${s.color} shrink-0`} />
                  <span className="text-muted-foreground w-14">{s.label}</span>
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${s.color} rounded-full`} style={{ width: `${s.pct}%` }} />
                  </div>
                  <span className="font-mono text-foreground w-8 text-right tabular-nums">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Risk Heatmap — Likelihood x Impact */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Risk Heatmap: Likelihood × Impact</h2>
          <div className="flex gap-2">
            <div className="flex flex-col justify-between text-[9px] text-muted-foreground font-mono py-1 pr-1">
              <span>High</span><span>Med</span><span>Low</span>
            </div>
            <div className="flex-1">
              <div className="grid grid-cols-3 gap-1.5">
                {RISK_HEATMAP.map((cell, i) => (
                  <div key={i} className={`flex flex-col items-center justify-center rounded-lg ${cell.bg} border ${cell.border} p-3 min-h-[60px]`}>
                    <span className={`text-xs font-bold ${cell.text} tabular-nums`}>{cell.count}</span>
                    <span className="text-[9px] text-muted-foreground">{cell.level}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-[9px] text-muted-foreground font-mono px-1">
                <span>Low Impact</span><span>Medium</span><span>High Impact</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detection activity chart */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Detection Activity: Last 24h</h2>
          <div className="flex items-center gap-3">
            {hoveredBar !== null ? (
              <span className="text-xs font-mono text-foreground tabular-nums">
                ~{Math.round((HISTOGRAM_BARS[hoveredBar]?.h ?? 0) * 18)} events · {HISTOGRAM_BARS[hoveredBar]?.label ?? ""}
              </span>
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </div>
        <div className="flex items-end gap-[3px] h-20" role="img" aria-label={HISTOGRAM_SUMMARY}>
          {HISTOGRAM_BARS.map(({ h, label }, i) => (
            <HistogramBar
              key={i}
              h={h}
              index={i}
              label={label}
              isHovered={hoveredBar === i}
              onHover={() => setHoveredBar(i)}
              onLeave={() => setHoveredBar(null)}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1 text-[10px] text-muted-foreground font-mono">
          <span>24h ago</span>
          <span>12h ago</span>
          <span>Now</span>
        </div>
      </div>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
