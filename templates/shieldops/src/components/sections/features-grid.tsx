"use client";

import {
  Eye, Zap, Lock, FileText, GitBranch, Activity,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { useParallaxLayers, useSplitReveal } from "@/lib/gsap-toolkit";
import { BorderGlow } from "@/components/ui/border-glow";

import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useRef } from "react";
import { SEV_OKLCH } from "./severity-data";

// ─── Feature Card ────────────────────────────────────────────────────────────
interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  accentClass: string;
  accentOklch: string;
  index: number;
}
function FeatureCard({ icon, title, description, accentClass, accentOklch, index }: FeatureCardProps) {
  return (
    <div
      className={`feature-card feature-card-${index} h-full`}
    >
      <BorderGlow glowColor={accentOklch} borderRadius="0.75rem" className="h-full">
        <SpotlightCard
          spotlightColor={accentOklch.replace(")", " / 0.15)")}
          className="card-highlighter-item group relative rounded-xl border border-border bg-surface-1 overflow-hidden h-full"
        >
          <div className="relative p-6">
            <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent ${accentClass} to-transparent`} />
            <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border ${accentClass.replace("via-", "border-").replace("/60", "/25")} bg-current/5`}>
              {icon}
            </div>
            <h3 className="text-sm font-semibold text-foreground mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
          </div>
        </SpotlightCard>
      </BorderGlow>
    </div>
  );
}

// ─── Data ────────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: <Eye className="h-5 w-5 text-primary" />,
    title: "Threat Intelligence Feed",
    description: "Real-time global threat intel with severity scoring, IOC enrichment, and automated triage across a federated set of commercial and open-source feeds.",
    accentClass: "via-primary/60",
    accentOklch: SEV_OKLCH.brand,
  },
  {
    icon: <Activity className="h-5 w-5 text-warning" />,
    title: "SIEM & Log Analytics",
    description: "Ingest, correlate, and query billions of events per day with sub-second search and ML-powered anomaly detection.",
    accentClass: "via-warning/60",
    accentOklch: SEV_OKLCH.warning,
  },
  {
    icon: <Zap className="h-5 w-5 text-info" />,
    title: "SOAR Automation",
    description: "Visual playbook builder with a library of pre-built integrations. Respond to incidents in seconds, not hours.",
    accentClass: "via-info/60",
    accentOklch: SEV_OKLCH.info,
  },
  {
    icon: <Lock className="h-5 w-5 text-safe" />,
    title: "Endpoint Detection & Response",
    description: "Continuous monitoring across all endpoints. Contain threats, isolate hosts, and remediate with one click.",
    accentClass: "via-safe/60",
    accentOklch: SEV_OKLCH.safe,
  },
  {
    icon: <FileText className="h-5 w-5 text-primary" />,
    title: "Compliance Automation",
    description: "SOC2, ISO 27001, HIPAA, and PCI-DSS evidence collection, gap analysis, and audit-ready reporting.",
    accentClass: "via-primary/60",
    accentOklch: SEV_OKLCH.brand,
  },
  {
    icon: <GitBranch className="h-5 w-5 text-info" />,
    title: "Identity & Access",
    description: "Privileged access management, just-in-time provisioning, and anomalous access behaviour detection.",
    accentClass: "via-info/60",
    accentOklch: SEV_OKLCH.info,
  },
];

// ─── Features Grid Section ──────────────────────────────────────────────────
export function FeaturesGridSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.06,
    scrollTrigger: true,
    triggerAmount: 0.3,
  });

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: ".features-glow-info", speed: -0.25 },
      { selector: ".features-glow-brand", speed: -0.15 },
    ],
  });

  // GSAP staggered card entrance
  useGSAP(
    () => {
      if (!sectionRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(".feature-card", {
        opacity: 0,
        y: 32,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
          once: true,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef}>
      <section
        ref={parallaxRef as React.RefObject<HTMLElement>}
        className="relative overflow-hidden"
        style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
      >
        {/* Background glows — WebGL (dark) / CSS fallback (light) */}
        <div className="pointer-events-none absolute inset-0">
          <div className="features-glow-info absolute right-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-info/[0.04] blur-3xl dark:bg-info/[0.08]" />
          <div className="features-glow-brand absolute left-0 top-1/4 h-[400px] w-[400px] rounded-full bg-primary/5 blur-3xl dark:bg-primary/10" />
        </div>

        {/* Grid background */}
        <div className="pointer-events-none absolute inset-0">
          <div
            className="grid-bg absolute inset-0 opacity-40"
            style={{
              maskImage: "radial-gradient(ellipse 80% 60% at 50% 50%, black, transparent)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 50%, black, transparent)",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          {/* Heading */}
          <div className="text-center" style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}>
            <span className="badge-brand text-xs rounded-full px-3 py-1 font-mono inline-block mb-4">
              Platform Capabilities
            </span>
            <h2
              ref={headlineRef as React.RefObject<HTMLHeadingElement>}
              className="text-3xl font-bold tracking-tight md:text-5xl"
            >
              Every tool your SOC needs, unified in one platform
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              Stop juggling 15 security tools. {SITE_CONFIG.name} replaces your fragmented stack with a deeply integrated security operations platform.
            </p>
          </div>

          {/* Cards */}
          <CardHighlighter className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <FeatureCard key={f.title} {...f} index={i} />
            ))}
          </CardHighlighter>
        </div>
      </section>
    </section>
  );
}
