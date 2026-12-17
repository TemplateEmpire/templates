"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { ArrowRight, ChevronRight } from "lucide-react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

// ─── Scroll reveal hook ─────────────────────────────────────────────────────
function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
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

// ─── Threat Feed Preview Section ────────────────────────────────────────────
export function ThreatPreviewSection() {
  const { ref: leftRef, visible: leftVisible } = useScrollReveal();
  const { ref: rightRef, visible: rightVisible } = useScrollReveal();

  return (
    <section className="bg-surface-1" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 items-center">
          <div
            ref={leftRef}
            style={{
              opacity: leftVisible ? 1 : 0,
              transform: leftVisible ? "translateX(0)" : "translateX(-24px)",
              transition: "opacity 0.55s ease, transform 0.55s ease",
            }}
          >
            <span className="badge-brand text-xs rounded-full px-3 py-1 font-mono inline-block mb-4">
              Live Intelligence
            </span>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">
              See every threat as it<br />
              <span className="text-primary">happens: in real time</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Our global sensor network ingests events across cloud, network, and endpoints. Every alert is enriched with context, scored by severity, and ready for automated response before your analyst even opens a ticket.
            </p>
            <ul className="space-y-3">
              {[
                    "Ingests 10T+ events/day across cloud, network, and endpoints",
                    "ML models trained on 5 years of attacker TTPs",
                    "Average detection latency under 90 seconds",
                  ].map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/threat-feed/" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80">
              View Threat Feed Demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Terminal-style threat feed mock */}
          <ThreatFeedTerminal containerRef={rightRef} visible={rightVisible} />
        </div>
      </div>
    </section>
  );
}

// ─── Terminal Mock ───────────────────────────────────────────────────────────
// DEMO_CONTENT: invented events.
const THREAT_ROWS = [
      { time: "04:07:42", sev: "CRITICAL", msg: "Nation-state C2 beaconing detected: 10.0.1.47 → 91.234.x.x", badge: "badge-critical" },
      { time: "04:07:39", sev: "HIGH",     msg: "Lateral movement: SMB relay attack on DC-PROD-01",            badge: "badge-high" },
      { time: "04:07:31", sev: "HIGH",     msg: "Privilege escalation via CVE-DEMO-0001 on WIN-WS-04",         badge: "badge-high" },
      { time: "04:07:18", sev: "MEDIUM",   msg: "Anomalous data exfil: 4.2GB uploaded to third-party storage", badge: "badge-medium" },
      { time: "04:07:05", sev: "LOW",      msg: "Port scan detected from 185.220.x.x (Tor exit node)",         badge: "badge-low" },
      { time: "04:06:58", sev: "INFO",     msg: "Threat intel updated: 1,247 new IOCs ingested",                badge: "badge-safe" },
    ];

function ThreatFeedTerminal({
  containerRef,
  visible,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  visible: boolean;
}) {
  return (
    <div
      ref={containerRef}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: "opacity 0.55s ease 0.1s, transform 0.55s ease 0.1s",
      }}
      className="scan-line relative rounded-xl border border-border bg-card overflow-hidden"
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <div className={`h-2.5 w-2.5 rounded-full ${"bg-critical pulse-critical"}`} />
        <span className="font-mono text-xs text-muted-foreground">{`threat-feed.live: ${SITE_CONFIG.name}`}</span>
      </div>
      <div className="p-4 font-mono text-xs space-y-2.5">
        {THREAT_ROWS.map((row, i) => (
          <div
            key={i}
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateX(0)" : "translateX(-8px)",
              transition: `opacity 0.4s ease ${i * 0.08}s, transform 0.4s ease ${i * 0.08}s`,
            }}
            className="flex items-start gap-3"
          >
            <span className="text-muted-foreground shrink-0">{row.time}</span>
            <span className={`${row.badge} rounded px-1.5 py-0.5 shrink-0 text-[10px] font-semibold`}>{row.sev}</span>
            <span className="text-foreground leading-relaxed">{row.msg}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 pt-1">
          
              <span className="text-info animate-pulse">▋</span>
              <span className="text-muted-foreground">Streaming live events...</span>
            
        </div>
      </div>
    </div>
  );
}
