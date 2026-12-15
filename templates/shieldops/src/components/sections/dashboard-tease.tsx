"use client";

import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { Activity, AlertTriangle, CheckSquare, ArrowRight } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * Three static dashboard-tease panes (Overview / Threat Feed /
 * Compliance) that surface the kit's strongest asset on the homepage.
 * Each pane links into the full dashboard route.
 *
 * DEMO_CONTENT: every figure is invented. Replace them before you publish.
 * ─────────────────────────────────────────────────────────────── */

function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          queueMicrotask(() => setVisible(true));
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, visible };
}

interface PaneProps {
  href: string;
  icon: typeof Activity;
  title: string;
  subtitle: string;
  /** Animation delay in milliseconds. */
  delay: number;
  children: React.ReactNode;
}

/* Entry animation: <RevealOnScroll> with per-pane delayMs — desktop gets
   MotionDiv whileInView, mobile keeps CSS .animate-fade-up to preserve
   Lighthouse mobile Perf. */
function Pane({ href, icon: Icon, title, subtitle, delay, children }: PaneProps) {
  return (
    <RevealOnScroll variant="fade-up" delayMs={delay} className="group">
      <Link
        href={href}
        className="block h-full rounded-xl border border-border bg-surface-1 p-5 transition-colors hover:border-primary/30 hover:bg-surface-2/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="flex items-center gap-2 mb-4">
          <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="text-sm font-semibold text-foreground">{title}</span>
        </div>
        {children}
        <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{subtitle}</span>
          <span className="inline-flex items-center gap-1 text-primary transition-transform group-hover:translate-x-0.5">
            Open <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </RevealOnScroll>
  );
}

export function DashboardTeaseSection() {
  const { ref, visible } = useScrollReveal();

  return (
    <section className="bg-surface-1/50" style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={ref}
          className="text-center max-w-2xl mx-auto mb-12"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(20px)",
            transition: "opacity 0.5s ease, transform 0.5s ease",
          }}
        >
          <span className="badge-low text-xs rounded-full px-3 py-1 font-mono inline-block mb-4">
            Inside the platform
          </span>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-3">
            Built for the people running your SOC at 3 a.m.
          </h2>
          <p className="text-muted-foreground">
            Three glimpses of the dashboard your team will actually live in. Tap any pane to explore.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Pane
            href="/dashboard/"
            icon={Activity}
            title="Overview"
            subtitle="Real-time KPIs, MITRE map, recent alerts"
            delay={0}
            /* delay values are now in milliseconds (CSS animation-delay) */
          >
            <div className="space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-2xl font-bold font-mono text-foreground">847</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Open alerts (24h)</div>
                </div>
                <div className="flex items-end gap-[2px] h-8">
                  {[40, 65, 30, 80, 55, 90, 70, 45].map((h, i) => (
                    <span
                      key={i}
                      className="w-1.5 rounded-sm bg-primary/40"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2 text-[10px] font-mono">
                
                    <span className="badge-critical rounded px-1.5 py-0.5">12 critical</span>
                    <span className="badge-high rounded px-1.5 py-0.5">38 high</span>
                  
              </div>
            </div>
          </Pane>

          <Pane
            href="/dashboard/threat-feed/"
            icon={AlertTriangle}
            title="Threat Feed"
            subtitle="Live IOCs, MITRE-tagged, severity-scored"
            delay={80}
          >
            <ul className="space-y-2">
              {[
                    { sev: "CRITICAL", badge: "badge-critical", text: "Nation-state C2 beaconing" },
                    { sev: "HIGH",     badge: "badge-high",     text: "Lateral movement: SMB relay" },
                    { sev: "MEDIUM",   badge: "badge-medium",   text: "Anomalous data exfil" },
                  ].map((row, i) => (
                <li key={`${row.sev}-${i}-${row.text}`} className="flex items-center gap-2 text-xs">
                  <span className={`${row.badge} rounded px-1.5 py-0.5 text-[9px] font-mono font-semibold shrink-0`}>
                    {row.sev}
                  </span>
                  <span className="text-muted-foreground truncate">{row.text}</span>
                </li>
              ))}
            </ul>
          </Pane>

          <Pane
            href="/dashboard/compliance/"
            icon={CheckSquare}
            title="Compliance"
            subtitle="SOC 2, ISO 27001, HIPAA controls"
            delay={160}
          >
            <div className="space-y-3">
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Controls passing</span>
                  <span className={`text-sm font-mono font-semibold ${"text-safe"}`}>94%</span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-3 overflow-hidden">
                  <div className="h-full rounded-full bg-safe" style={{ width: "94%" }} />
                </div>
              </div>
              {/* Cert-status rail — DEMO_CONTENT: ticks are CAPABILITY indicators (does the kit
                  scaffold support each framework?), NOT certifications the operator holds. Developer
                  builds render the framework names as capability labels (no ticks) so an
                  unedited deploy cannot accidentally publish a certification-held claim. */}
              <div className="flex gap-3 text-[10px] font-mono">
                
                    <span className="text-safe">SOC 2 ✓</span>
                    <span className="text-safe">ISO 27001 ✓</span>
                    <span className="text-warning">HIPAA ▲</span>
                  
              </div>
            </div>
          </Pane>
        </div>
      </div>
    </section>
  );
}
