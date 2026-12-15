"use client";

import { useRef, useState, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * Status text below describes platform CAPABILITY (what the product
 * does for that framework), not certifications HELD by the operator.
 * This is legally clean for a demo. If you go on to publish literal
 * certification claims (e.g. "ISO 27001 certified"), substantiate
 * each one with a current third-party audit report before shipping.
 * Unqualified certification claims can create legal liability.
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

const COMPLIANCE_BADGES = [
  { label: "SOC 2 Type II", status: "Continuous monitoring" },
  { label: "ISO 27001",     status: "Evidence collection" },
  { label: "HIPAA",         status: "Audit-ready reporting" },
  { label: "PCI-DSS",       status: "Control mapping" },
  { label: "FedRAMP",       status: "Compliance dashboard" },
  { label: "GDPR",          status: "Data residency options" },
];

export function ComplianceBadgesSection() {
  const { ref: headingRef, visible: headingVisible } = useScrollReveal();
  const { ref: badgesRef, visible: badgesVisible } = useScrollReveal();

  return (
    <section style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <div
          ref={headingRef}
          style={{
            opacity: headingVisible ? 1 : 0,
            transform: headingVisible ? "translateY(0)" : "translateY(16px)",
            transition: "opacity 0.5s ease, transform 0.5s ease",
          }}
        >
          <span className="badge-safe text-xs rounded-full px-3 py-1 font-mono inline-block mb-4">
            Compliance Ready
          </span>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">
            Audit-ready from day one
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-10">
            Continuous compliance monitoring with automated evidence collection, control mapping, and one-click audit reports.
          </p>
        </div>
        <div ref={badgesRef} className="flex flex-wrap items-center justify-center gap-3">
          {COMPLIANCE_BADGES.map((b, i) => (
            <div
              key={b.label}
              style={{
                opacity: badgesVisible ? 1 : 0,
                transform: badgesVisible ? "scale(1)" : "scale(0.9)",
                transition: `opacity 0.4s ease ${i * 0.06}s, transform 0.4s ease ${i * 0.06}s`,
              }}
              className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-1 px-5 py-3"
            >
              <CheckCircle2 className="h-4 w-4 text-safe" />
              <div className="text-left">
                <div className="text-sm font-semibold text-foreground">{b.label}</div>
                <div className="text-xs text-safe">{b.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
