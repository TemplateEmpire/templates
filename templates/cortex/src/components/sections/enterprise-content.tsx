import Link from "next/link";
import {
  Shield, FileCheck, Globe, Lock, Scroll, HeartPulse, EyeOff, Gauge, ArrowRight,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { AmbientGlow } from "@/components/ui/ambient-glow";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  shield: Shield, "file-check": FileCheck, globe: Globe, lock: Lock,
  scroll: Scroll, "heart-pulse": HeartPulse, "eye-off": EyeOff, gauge: Gauge,
};

const FEATURES = [
  { title: "SSO / SAML 2.0", description: "Enforce org-wide authentication via any SAML 2.0 or OIDC identity provider, with JIT provisioning and SCIM 2.0 user lifecycle.", icon: "shield" },
  { title: "Evidence exports", description: "Export audit logs, approval history and access lists for your own reviews.", icon: "file-check" },
  { title: "Custom Data Residency", description: "Choose where your workspace runs: US, EU or Asia Pacific. Trace data stays in the region you select.", icon: "globe" },
  { title: "Role-Based Access Control", description: "Granular permissions per workspace, agent, and API key. Enforce least-privilege policies with audit trails.", icon: "lock" },
  { title: "Audit Logging (1 Year)", description: "Every API call, approval decision, and agent action logged with an immutable, exportable audit trail.", icon: "scroll" },
  { title: "Uptime SLA", description: "Priority incident response, a dedicated support channel and an uptime commitment in your contract.", icon: "heart-pulse" },
  { title: "PII Redaction", description: "Automatic detection and redaction of personal data across agent traces, logs, and exports.", icon: "eye-off" },
  { title: "Rate Limits & Budgets", description: "Per-agent token budgets, per-team API rate limits, and automatic cost alerting when thresholds are reached.", icon: "gauge" },
];

export function EnterpriseContent() {
  return (
    <div className="py-[clamp(5rem,8vh,7rem)]">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <AmbientGlow
          color={[0.18, 0.08, 0.55]}
          centre={[0.5, 0.4]}
          radius={[1.0, 0.7]}
          intensity={0.14}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vh,5rem)]">
          <div className="text-center mb-16 animate-fade-up">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
              Enterprise
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold tracking-tight text-(--text-primary)">
              Built for production. Governed by design.
            </h1>
            <p className="mt-4 text-lg text-(--text-secondary) max-w-2xl mx-auto">
              Single sign-on, data residency, audit exports and dedicated support, ready for a security review.
            </p>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <section className="cv-auto py-[clamp(3rem,5vh,4.5rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ title, description, icon }, i) => {
              const Icon = ICON_MAP[icon] ?? Shield;
              return (
                <div
                  key={title}
                  className="animate-fade-up"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <SpotlightCard
                    spotlightColor="var(--glow-faint)"
                    className="panel p-5 h-full"
                  >
                    <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-(--brand-violet-muted) border border-(--border-accent) mb-4">
                      <Icon className="w-4.5 h-4.5 text-(--brand-violet)" aria-hidden />
                    </div>
                    <h3 className="text-sm font-semibold text-(--text-primary) mb-2">{title}</h3>
                    <p className="text-xs text-(--text-secondary) leading-relaxed">{description}</p>
                  </SpotlightCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cv-auto py-[clamp(3rem,5vh,4.5rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-up">
            <h2 className="text-[clamp(1.5rem,3vw,2.2rem)] font-bold text-(--text-primary) mb-4">
              Ready to deploy at enterprise scale?
            </h2>
            <p className="text-lg text-(--text-secondary) max-w-xl mx-auto mb-8">
              Talk to our team about single sign-on, data residency and custom deployment.
            </p>
            <Link
              href="/contact/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Contact sales <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
